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
