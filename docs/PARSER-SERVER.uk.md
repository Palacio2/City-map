# Сервер парсера

Сайт працює на Vercel, база, вхід і листи — у Supabase, а парсер (`server/`) постійно працює на окремому сервері за адресою https://kvartal-api.duckdns.org. Сайт бере адресу зі змінної `VITE_API_URL` (закінчується на `/api`); вона ж має бути дозволена в `connect-src` у `vercel.json`.

| Що | Де на сервері |
| --- | --- |
| Код | `/opt/kvartal/releases/<коміт>`, поточний — посилання `/opt/kvartal/current` |
| Node.js 24 | `/opt/kvartal/node`, окремо від системного |
| Карти, полігони, журнал | `/var/lib/kvartal/data` |
| Ключі | `/etc/kvartal/parser.env`, читає лише root |
| Служба | `kvartal-parser` ([kvartal-parser.service](../server/deploy/kvartal-parser.service)) |
| Вхід ззовні | nginx ([nginx.conf](../server/deploy/nginx.conf)), сертифікат оновлює certbot |

`parser.env` містить `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `WAQI_TOKEN`, `NODE_ENV=production`, `HOST=127.0.0.1`, `PORT=3001` і `ALLOWED_ORIGINS` з адресою сайту.

## Оновити код

Vercel оновлює лише сайт. Після змін у `server/` або `shared/` з кореня репозиторію:

```sh
SHA=$(git rev-parse --short HEAD)
git archive HEAD package.json server shared | ssh СЕРВЕР "sudo mkdir -p /opt/kvartal/releases/$SHA && sudo tar -x -C /opt/kvartal/releases/$SHA"
ssh СЕРВЕР "cd /opt/kvartal/releases/$SHA/server && sudo env PATH=/opt/kvartal/node/bin:/usr/bin:/bin npm ci --omit=dev --ignore-scripts && sudo ln -sfn /opt/kvartal/releases/$SHA /opt/kvartal/current && sudo systemctl restart kvartal-parser"
```

Перезапуск зупиняє парсинг, що саме триває. Щоб повернути попередню версію, спрямуйте `current` на попередню папку й перезапустіть службу.

## Оновити карту

Файли воєводств — з https://download.geofabrik.de/europe/poland.html. Їх кладуть у `/var/lib/kvartal/data`, і вони одразу з'являються у списку в адмінці.

## Автоматичний збір міст

Коли його ввімкнено в адмінці (вкладка парсера), сервер щоночі з 1:00 до 6:00 збирає до 15 нових міст від 10 тисяч мешканців, від найбільших. Код — `server/autopilot/`.

- Міста, які вже є на сайті, робот не чіпає. Нове місто отримує стан «зібрано автоматично» й позначку на сайті; якщо цифри дивні, воно сховане, доки адмін не натисне «Перевірено».
- Межі районів беруться з OpenStreetMap, а якщо там неповні, з державної карти BDOT10k або з назв кадастрових дільниць (obręby). Якщо жодне джерело не охоплює 90 % мешканців, але відомі райони охоплюють хоча б половину, решта зберігається як «Pozostała część miasta». Інакше місто зберігається цілим.
- Мешканців районів пораховано за сіткою перепису 2021 і приведено до нинішнього населення міста з GUS. Це оцінка: у Кракові, Бидгощі й Катовіце вона відрізнялась від даних мерій здебільшого до 14 %, подекуди більше. Точне число можна вписати в поле «Зареєстровані мешканці».
- Карти воєводств робот завантажує сам і оновлює раз на два місяці; усі разом займають близько 2 ГБ.

Після збору робот рахує оцінки «Як тут жити» (`server/services/walking/`): спершу містам, які їх не мають, потім кожному раз на два місяці. Карта, розклад і ціни беруться свіжі. Щоб додати місту розклад, допишіть адресу GTFS у `timetables.js`, новішу карту шуму — у `noiseMaps.js`. Без неї тиша рахується за державною картою 2017 року (https://iip.ekoportal.gov.pl, без оплати й обмежень), якщо місто там є й мапа повна. Перевірити місто без запису в базу: `server/scripts/trial-scores.mjs`. Найбільше місто, Варшава, потребує близько 1,5 ГБ пам'яті, тому службі дозволено 2 ГБ.

Перед першим увімкненням у `/var/lib/kvartal/data` треба покласти `population-grid-2021.csv`, його робить `server/scripts/build-population-grid.mjs`. Перевірити місто без запису в базу: `server/scripts/trial-city.mjs`.
