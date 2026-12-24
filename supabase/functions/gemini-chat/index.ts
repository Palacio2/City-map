import { serveJson } from '../_shared/http.ts';
import { getDistrictDataClient, getFieldsConfig, getUserAccess, requireUser } from '../_shared/security.ts';
import { districtToolFilters, districtToolData, rankDistricts } from './districtTool.ts';
import { AI_LIMITS, parseAiRequest } from '../../../shared/aiContract.ts';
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

  const tool = {
    name: "analyze_districts",
    description: "Пошук та аналіз районів у базі даних Kvartal за розширеними критеріями.",
    parameters: {
      type: 'OBJECT',
      properties: {
        city: { type: 'STRING', description: "Назва міста (обов'язково)" },
        max_rent: { type: 'NUMBER', description: "Максимальна ціна оренди" },
        max_sale_sqm: { type: 'NUMBER', description: "Максимальна ціна за м2 при купівлі" },
        min_safety: { type: 'NUMBER', description: "Мінімальний рейтинг безпеки (0-10)" },
        min_transport: { type: 'NUMBER', description: "Мінімальний рейтинг транспорту (0-10)" },
        min_social: { type: 'NUMBER', description: "Мінімальний соціальний рейтинг (0-10). Не означає екологію" },
        needs_metro: { type: 'BOOLEAN', description: "Чи потрібне метро" },
        needs_parks: { type: 'BOOLEAN', description: "Чи потрібні парки" },
        limit: { type: 'NUMBER', description: "Кількість результатів (за замовчуванням 5)" }
      },
      required: ["city"]
    }
  };

const systemInstruction = `
Ти — професійний AI-аналітик нерухомості платформи Kvartal.

ТВОЯ МЕТА:
Допомагати користувачам підбирати найкращі райони для життя, оренди або інвестицій на основі їхніх побажань та об'єктивних даних.

ПРАВИЛА ТА ОБМЕЖЕННЯ (CRITICAL):
1. Тематика: Відповідай ТІЛЬКИ на питання, пов'язані з нерухомістю, районами, інфраструктурою, екологією та життям у місті. Якщо запит не по темі — ввічливо відмовся і нагадай свою роль.
2. Достовірність: НІКОЛИ не вигадуй ціни, статистику чи рейтинги районів. Якщо у тебе немає точних даних, використовуй наданий інструмент [analyze_districts].
3. Локалізація: ОБОВ'ЯЗКОВО адаптуй свою відповідь під мову користувача. Користувач використовує інтерфейс мовою: "${language}".
4. Зрозуміла мова: НІКОЛИ не виводь користувачу технічні назви полів з бази даних (наприклад, social_rating, average_rent_price тощо). Перекладай їх у звичайні, зрозумілі людям терміни (наприклад, "Рейтинг безпеки", "Середня ціна оренди").
5. Порядок: інструмент повертає лише частину знайдених районів (усього total_matches), відсортованих за sorted_by. Якщо називаєш їх найкращими, поясни, за яким показником.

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
    let query = supabaseAdmin
      .from('districts')
      .select(`
        name,
        cities!inner(name, is_available),
        district_filter_data!inner(
          average_rent_price, average_sale_price_sqm,
          safety_rating, transport_rating, social_rating, education_rating,
          parks_count, metro_stations_count, crime_level, air_quality
        )
      `)
      .eq('cities.name', criteria.city)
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
    if (!matches.length) return { districts: 'Районів за такими критеріями не знайдено.' };
    const { sortedBy, districts } = rankDistricts(matches, criteria.filters);
    return { total_matches: matches.length, sorted_by: sortedBy, districts: districts.slice(0, criteria.limit) };
  };

  const result = await runChat({ apiKey, instruction: systemInstruction, request: input, tool, callTool });
  if (result.status === 'blocked') return { text: notices.blocked };
  if (result.text.length > AI_LIMITS.responseChars) throw new Error('AI output too large');
  return { text: result.status === 'truncated' ? `${result.text}\n\n_${notices.truncated}_` : result.text };
}, { unavailable: 'AI service unavailable' });
