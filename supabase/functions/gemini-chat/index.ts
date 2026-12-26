import { serveJson } from '../_shared/http.ts';
import { getDistrictDataClient, getFieldsConfig, getUserAccess, requireUser } from '../_shared/security.ts';
import { analyzeDistrictsTool, districtToolFilters, districtToolData, findCity, rankDistricts } from './districtTool.ts';
import { AI_LIMITS, parseAiRequest } from '../../../shared/aiContract.ts';
import type { Language } from '../../../shared/languages.ts';
import { readJsonObject, RequestError } from '../_shared/request.ts';
import { buildInstruction } from './instruction.ts';
import { runChat } from './model.ts';

const NOTICES = {
  uk: { disabled: 'Адміністратор тимчасово вимкнув AI-помічника.', blocked: 'Я не можу відповісти на це запитання. Спробуйте запитати про райони чи нерухомість.', offTopic: 'Я допомагаю лише з вибором району та житла. Напишіть місто й бюджет, і я підкажу варіанти.', truncated: 'Відповідь скорочено. Попросіть продовжити або поставте вужче запитання.' },
  en: { disabled: 'The administrator has temporarily switched off the AI assistant.', blocked: 'I cannot answer this question. Try asking about districts or real estate.', offTopic: 'I only help with choosing a district and a home. Tell me the city and your budget, and I will suggest options.', truncated: 'The answer was cut short. Ask me to continue or ask a narrower question.' },
  pl: { disabled: 'Administrator tymczasowo wyłączył asystenta AI.', blocked: 'Nie mogę odpowiedzieć na to pytanie. Zapytaj o dzielnice lub nieruchomości.', offTopic: 'Pomagam tylko w wyborze dzielnicy i mieszkania. Podaj miasto i budżet, a zaproponuję opcje.', truncated: 'Odpowiedź została skrócona. Poproś o kontynuację lub zadaj węższe pytanie.' },
} satisfies Record<Language, Record<'disabled' | 'blocked' | 'offTopic' | 'truncated', string>>;

serveJson(async req => {
  const { user } = await requireUser(req);
  const access = await getUserAccess(req);
  if (!access.isRealtor) throw new RequestError('Realtor subscription required', 403);

  const supabaseAdmin = getDistrictDataClient();
  const { data: settings, error: settingsError } = await supabaseAdmin.from('ai_settings').select('enabled').maybeSingle();
  if (settingsError || typeof settings?.enabled !== 'boolean') throw new Error('AI settings unavailable');

  const raw = await readJsonObject(req, 96_000);
  let input;
  try { input = parseAiRequest(raw); } catch { throw new RequestError('Invalid AI request'); }
  const { context, language } = input;
  const notices = NOTICES[language];
  if (!settings.enabled) return { text: notices.disabled };
  const apiKey = Deno.env.get('GEMINI_API_KEY');
  if (!apiKey) throw new Error('AI is not configured');
  const { data: quota, error: quotaError } = await supabaseAdmin.rpc('claim_ai_request', {
    p_user_id: user.id, p_hourly_limit: AI_LIMITS.hourlyRequests, p_daily_limit: AI_LIMITS.dailyRequests,
  });
  if (quotaError) throw new Error('AI quota unavailable');
  if (quota !== true) throw new RequestError('AI request limit reached', 429);

  const { data: cityRows, error: citiesError } = await supabaseAdmin.from('cities').select('name, data_state').eq('is_available', true).order('name');
  if (citiesError) throw citiesError;
  const cities = cityRows.map(city => city.name);
  const unverified = cityRows.filter(city => city.data_state !== 'verified').map(city => city.name);
  const tool = analyzeDistrictsTool(cities);

  const systemInstruction = buildInstruction({ cities, unverified, language, context });

  const callTool = async (args: Record<string, unknown>) => {
    const fields = await getFieldsConfig();
    let criteria;
    // The model may correct its own arguments; a database failure is not its fault.
    try { criteria = districtToolFilters(args, fields, access); }
    catch (error) { return { error: error instanceof Error ? error.message : 'Invalid arguments' }; }
    const city = findCity(criteria.city, cities);
    if (!city) return { error: 'This city is not in the database', available_cities: cities };
    let query = supabaseAdmin
      .from('districts')
      .select(`
        name,
        cities!inner(name, is_available),
        district_filter_data!inner(
          average_rent_price, average_sale_price_sqm,
          safety_rating, rating_details,
          parks_count, metro_stations_count, crime_level, air_quality
        )
      `)
      .eq('cities.name', city)
      .eq('is_available', true)
      .eq('cities.is_available', true);

    for (const filter of criteria.filters) {
      query = query[filter.operator]('district_filter_data.' + filter.column, filter.value);
      if (filter.operator === 'lte') query = query.gt('district_filter_data.' + filter.column, 0);
    }
    // A city has far fewer districts; the best ones are chosen here, not by the order of rows in the table.
    const { data, error } = await query.limit(1000);
    if (error) throw error;
    const matches = districtToolData(data ?? [], fields, access)
      .filter(({ scores }) => !criteria.minTransport || (scores.transport ?? 0) >= criteria.minTransport);
    if (!matches.length) return { city, total_matches: 0, note: 'Місто є в базі, але районів за такими критеріями не знайдено.' };
    const { sortedBy, districts } = rankDistricts(matches, criteria.filters, criteria.important);
    return { total_matches: matches.length, sorted_by: sortedBy, districts: districts.slice(0, criteria.limit) };
  };

  const result = await runChat({ apiKey, instruction: systemInstruction, request: input, tool, callTool });
  if (result.status === 'blocked') return { text: notices.blocked };
  if (result.status === 'off_topic') return { text: notices.offTopic };
  if (result.text.length > AI_LIMITS.responseChars) throw new Error('AI output too large');
  return { text: result.status === 'truncated' ? `${result.text}\n\n_${notices.truncated}_` : result.text };
}, { unavailable: 'AI service unavailable' });
