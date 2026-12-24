export const LOGS = {
    START: (city, count) => `🚀 ПІДГОТОВКА: ${city} | Районів: ${count}`,
    END: (count, totalTime) => `🎉 ПАРСИНГ ЗАВЕРШЕНО! Районів: ${count} | Загальний час: ${totalTime}s`,

    OSM_START: (file) => `🗺️ Початок читання PBF: ${file}`,
    OSM_PASS_1: (count, ms) => `🔎 Прохід 1 (Шляхи): Знайдено ${count} об'єктів (${ms}ms)`,
    OSM_PASS_2: (count, ms) => `📍 Прохід 2 (Точки): Прочитано ${count} координат (${ms}ms)`,
    OSM_SUCCESS: (name, count, foundStr, zeroStr) => `📍 OSM [${name}]: Разом ${count} шт.\n   ✅ Знайдено: ${foundStr || 'нічого'}\n   ❌ По нулях: ${zeroStr || 'немає'}`,

    MACRO_SUCCESS: (city, { salary, unemployment, population }) => `💰 GUS [${city}]: зарплата ${salary ?? '—'}, безробіття ${unemployment ?? '—'}%, населення ${population ?? '—'}`,
    AQI_SUCCESS: (name, val) => `🍃 AQI [${name}]: ${val}`,
    AQI_FAIL: (name) => `⚠️ AQI [${name}]: Дані відсутні або таймаут`,

    ERR_CRITICAL: (err) => `❌ КРИТИЧНА ПОМИЛКА: ${err}`,
};
