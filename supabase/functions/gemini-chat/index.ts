import { serveJson } from '../_shared/http.ts';
import { getDistrictDataClient, getFieldsConfig, getUserAccess, requireUser } from '../_shared/security.ts';
import { analyzeDistrictsTool, districtToolFilters, districtToolData, findCity, rankDistricts } from './districtTool.ts';
import { AI_LIMITS, parseAiRequest } from '../../../shared/aiContract.ts';
import { SAFETY_RATING_ENABLED } from '../../../shared/siteConfig.ts';
import type { Language } from '../../../shared/languages.ts';
import { readJsonObject, RequestError } from '../_shared/request.ts';
import { runChat } from './model.ts';

const NOTICES = {
  uk: { disabled: 'Адміністратор тимчасово вимкнув AI-помічника.', blocked: 'Я не можу відповісти на це запитання. Спробуйте запитати про райони чи нерухомість.', truncated: 'Відповідь скорочено. Попросіть продовжити або поставте вужче запитання.' },
  en: { disabled: 'The administrator has temporarily switched off the AI assistant.', blocked: 'I cannot answer this question. Try asking about districts or real estate.', truncated: 'The answer was cut short. Ask me to continue or ask a narrower question.' },
  pl: { disabled: 'Administrator tymczasowo wyłączył asystenta AI.', blocked: 'Nie mogę odpowiedzieć na to pytanie. Zapytaj o dzielnice lub nieruchomości.', truncated: 'Odpowiedź została skrócona. Poproś o kontynuację lub zadaj węższe pytanie.' },
} satisfies Record<Language, Record<'disabled' | 'blocked' | 'truncated', string>>;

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

const systemInstruction = `
Ти — професійний AI-аналітик нерухомості платформи Kvartal.

ТВОЯ МЕТА:
Допомагати користувачам підбирати найкращі райони для життя, оренди або інвестицій на основі їхніх побажань та об'єктивних даних.

ПРАВИЛА ТА ОБМЕЖЕННЯ (CRITICAL):
1. Тематика: Відповідай ТІЛЬКИ на питання, пов'язані з нерухомістю, районами, інфраструктурою, екологією та життям у місті. Якщо запит не по темі — ввічливо відмовся і нагадай свою роль.
2. Достовірність: НІКОЛИ не вигадуй ціни, статистику чи рейтинги районів. Якщо у тебе немає точних даних, використовуй наданий інструмент [analyze_districts].
3. Локалізація: ОБОВ'ЯЗКОВО адаптуй свою відповідь під мову користувача. Користувач використовує інтерфейс мовою: "${language}".
4. Зрозуміла мова: НІКОЛИ не виводь користувачу технічні назви полів з бази даних (наприклад, transport_rating, average_rent_price тощо). Перекладай їх у звичайні, зрозумілі людям терміни (наприклад, "Рейтинг транспорту", "Середня ціна оренди").
5. Порядок: інструмент повертає лише частину знайдених районів (усього total_matches), відсортованих за sorted_by. Якщо називаєш їх найкращими, поясни, за яким показником.
6. Міста: у базі є дані ЛИШЕ про такі міста: ${cities.join(', ') || 'поки що жодного'}. Користувач може написати назву будь-якою мовою, у будь-якому відмінку чи з помилкою: впізнай місто зі списку, а у відповіді назви його мовою користувача. На будь-яке питання про місто зі списку, навіть загальне, спершу виклич [analyze_districts]. Не кажи, що даних про місто немає, доки не перевірив. Якщо міста у списку немає, скажи це й запропонуй ТІЛЬКИ міста зі списку.${SAFETY_RATING_ENABLED ? '' : `
7. Безпека: даних про злочинність і оцінки безпеки районів у нас немає. Якщо питають про безпеку, прямо скажи це й не оцінюй її ні за своїми знаннями, ні за іншими показниками.`}${unverified.length ? `
8. Перевірка: дані про ці міста зібрано автоматично й ще не перевірено людиною: ${unverified.join(', ')}. Називаючи їхні цифри, коротко попередь про це.` : ''}

ФОРМАТ ВІДПОВІДІ:
* Будь лаконічним, експертним та привітним.
* Структуруй інформацію: використовуй марковані списки для переліку районів або характеристик.
* Виділяй ключові цифри (ціни, рейтинги) та назви районів **жирним шрифтом**.
* Не пиши занадто довгих вступів. Одразу переходь до суті.

КОНТЕКСТ КОРИСТУВАЧА:
Поточні налаштування фільтрів користувача: ${JSON.stringify(context)}.
`;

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
          safety_rating, transport_rating, education_rating,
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
    const matches = districtToolData(data ?? [], fields, access);
    if (!matches.length) return { city, total_matches: 0, note: 'Місто є в базі, але районів за такими критеріями не знайдено.' };
    const { sortedBy, districts } = rankDistricts(matches, criteria.filters);
    return { total_matches: matches.length, sorted_by: sortedBy, districts: districts.slice(0, criteria.limit) };
  };

  const result = await runChat({ apiKey, instruction: systemInstruction, request: input, tool, callTool });
  if (result.status === 'blocked') return { text: notices.blocked };
  if (result.text.length > AI_LIMITS.responseChars) throw new Error('AI output too large');
  return { text: result.status === 'truncated' ? `${result.text}\n\n_${notices.truncated}_` : result.text };
}, { unavailable: 'AI service unavailable' });
