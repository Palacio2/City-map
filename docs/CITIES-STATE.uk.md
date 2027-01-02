# Стан міст: що перевірено, де проблеми, що лишилося

**Знімок на 2 січня 2027 року, день.** Робот щоночі додає міста, тому числа нижче старіють. Спершу виконайте запит «Поточний стан», а цей файл читайте, щоб не перевіряти вдруге те, що вже перевірено.

Зібрано 121 із 382 міст Польщі від 10 тисяч мешканців, усі 121 позначено перевіреними. Лишилося 261.

| Група | Міст | Що робити |
| --- | --- | --- |
| Гаразд | 54 | Нічого |
| Мало цін продажу | 20 | Лише якщо з'явиться нове джерело цін |
| Без поділу на райони | 47 | Лише якщо з'явиться нове джерело меж |

«Гаразд» означає: місто поділене на райони й щонайменше половина районів має ціну продажу. Оренди й фото це не стосується, їх видно в таблицях.

## Що вже перевірено, вдруге не треба

- Населення, зарплата й безробіття в усіх 121 місті збігаються з GUS за 2025 рік. Мешканці окремих районів є оцінкою.
- Порожні ціни дозбирано з реєстру RCN (продаж) і Otodom (оренда) в містах, зібраних до 31 грудня. Де ціни немає й тепер, там або мало угод, або реєстр їх не віддає.
- Межі для 32 цілих міст, зібраних до 31 грудня, шукали в OpenStreetMap, BDOT10k та EGiB: повного поділу немає (найкраще Włocławek, 51 %). Для 13 цілих міст ночі 2 січня ті самі джерела перевірив лише робот.
- Фото, знайдені роботом для міст 31 грудня і 2 січня, переглянуто очима: 48 прийнято, 8 відхилено. Фото старіших міст у цій перевірці не переглядали.

## Відомі проблеми

- **Jelenia Góra:** жодної ціни продажу. Реєстр під її кодом віддає угоди сусіднього повіту, відкритого файла міста не знайдено.
- **Sieradz:** немає ціни продажу.
- **Łomża, Ostrołęka, Puławy, Szczecinek, Kwidzyn:** цілі міста без ціни оренди. Загалом оренди зовсім немає у 45 містах.
- **Oświęcim, Zduńska Wola:** 2 січня показані цілими. Попередні райони були непридатні: назви земельного реєстру замість 12 офіційних osiedli в Oświęcim і самі числа в Zduńska Wola. Копія старих рядків: сервер парсера, `/var/lib/kvartal/data/logs/make-whole-2027-01-02/`.
- **Poznań:** державний реєстр віддає лише 6 угод. Ціни пораховано з файлів самого міста (bip.geopoz.poznan.pl), робот цього джерела не знає.
- **Tarnobrzeg, Kutno, Ciechanów, Skarżysko-Kamienna:** у міських документах інші межі районів, тому числа звідти не переносили.
- **Фото:** є в 913 із 1470 районів. Зовсім без фото Starachowice, Oświęcim і Zduńska Wola; для двох останніх робот шукатиме фото найближчої ночі.

## Міста

### Гаразд

| Місто | Районів | З ціною продажу | З орендою | З фото |
| --- | --- | --- | --- | --- |
| Warszawa | 18 | 18 | 18 | 18 |
| Kraków | 18 | 18 | 18 | 18 |
| Wrocław | 48 | 46 | 42 | 45 |
| Łódź | 57 | 47 | 38 | 38 |
| Poznań | 42 | 42 | 29 | 35 |
| Gdańsk | 35 | 32 | 28 | 33 |
| Szczecin | 37 | 35 | 27 | 34 |
| Lublin | 27 | 22 | 22 | 23 |
| Bydgoszcz | 29 | 20 | 17 | 29 |
| Białystok | 29 | 28 | 19 | 28 |
| Katowice | 22 | 22 | 19 | 21 |
| Gdynia | 21 | 21 | 19 | 20 |
| Częstochowa | 20 | 17 | 10 | 16 |
| Rzeszów | 33 | 31 | 21 | 19 |
| Toruń | 24 | 21 | 12 | 22 |
| Sosnowiec | 27 | 17 | 6 | 21 |
| Gliwice | 21 | 16 | 12 | 15 |
| Olsztyn | 18 | 16 | 2 | 8 |
| Bielsko-Biała | 28 | 27 | 12 | 23 |
| Zabrze | 21 | 20 | 6 | 18 |
| Bytom | 12 | 10 | 5 | 10 |
| Rybnik | 27 | 18 | 6 | 22 |
| Ruda Śląska | 11 | 11 | 5 | 11 |
| Opole | 29 | 18 | 8 | 14 |
| Tychy | 16 | 10 | 1 | 10 |
| Gorzów Wielkopolski | 18 | 11 | 2 | 9 |
| Dąbrowa Górnicza | 18 | 9 | 5 | 14 |
| Płock | 16 | 9 | 0 | 5 |
| Tarnów | 16 | 12 | 0 | 9 |
| Chorzów | 5 | 4 | 4 | 5 |
| Wałbrzych | 21 | 16 | 2 | 13 |
| Kalisz | 26 | 16 | 2 | 18 |
| Nowy Sącz | 25 | 15 | 0 | 7 |
| Mysłowice | 8 | 8 | 0 | 6 |
| Piła | 9 | 7 | 0 | 2 |
| Ostrów Wielkopolski | 9 | 6 | 0 | 4 |
| Siemianowice Śląskie | 5 | 5 | 3 | 5 |
| Gniezno | 18 | 9 | 0 | 8 |
| Żory | 15 | 11 | 0 | 10 |
| Tarnowskie Góry | 11 | 8 | 0 | 11 |
| Leszno | 8 | 8 | 0 | 4 |
| Zamość | 16 | 10 | 0 | 8 |
| Przemyśl | 21 | 15 | 0 | 10 |
| Będzin | 7 | 7 | 0 | 5 |
| Świdnica | 6 | 6 | 0 | 4 |
| Piekary Śląskie | 7 | 4 | 0 | 7 |
| Wejherowo | 8 | 7 | 0 | 2 |
| Świętochłowice | 5 | 5 | 0 | 2 |
| Wodzisław Śląski | 9 | 5 | 0 | 3 |
| Kołobrzeg | 10 | 8 | 0 | 1 |
| Krosno | 12 | 9 | 0 | 2 |
| Dębica | 11 | 10 | 0 | 1 |
| Kutno | 6 | 4 | 0 | 1 |
| Nysa | 7 | 5 | 0 | 3 |

### Мало цін продажу (менш ніж у половині районів)

| Місто | Районів | З ціною продажу | З орендою | З фото |
| --- | --- | --- | --- | --- |
| Radom | 71 | 21 | 6 | 13 |
| Kielce | 43 | 17 | 3 | 16 |
| Legnica | 40 | 19 | 0 | 13 |
| Grudziądz | 24 | 11 | 0 | 11 |
| Jaworzno | 8 | 3 | 0 | 4 |
| Jastrzębie-Zdrój | 12 | 5 | 0 | 9 |
| Jelenia Góra | 10 | 0 | 2 | 8 |
| Konin | 19 | 9 | 0 | 9 |
| Głogów | 17 | 7 | 0 | 8 |
| Ostrowiec Świętokrzyski | 22 | 7 | 0 | 6 |
| Mielec | 8 | 3 | 0 | 4 |
| Kędzierzyn-Koźle | 9 | 4 | 0 | 6 |
| Zgierz | 12 | 5 | 0 | 5 |
| Bełchatów | 26 | 11 | 0 | 8 |
| Starachowice | 17 | 8 | 0 | 0 |
| Otwock | 13 | 5 | 0 | 3 |
| Tarnobrzeg | 16 | 4 | 0 | 5 |
| Mikołów | 7 | 3 | 0 | 5 |
| Ciechanów | 11 | 5 | 0 | 1 |
| Skarżysko-Kamienna | 15 | 6 | 0 | 4 |

### Без поділу на райони

Ціни продажу й оренди та фото є в усіх, крім названих у «Відомих проблемах».

Zielona Góra, Elbląg, Koszalin, Włocławek, Słupsk, Siedlce, Suwałki, Lubin, Pruszków, Inowrocław, Stargard, Piotrków Trybunalski, Pabianice, Łomża, Ełk, Tomaszów Mazowiecki, Tczew, Chełm, Rumia, Stalowa Wola, Biała Podlaska, Legionowo, Piaseczno, Racibórz, Ostrołęka, Marki, Ząbki, Zawiercie, Skierniewice, Starogard Gdański, Puławy, Radomsko, Mińsk Mazowiecki, Żyrardów, Świnoujście, Chojnice, Sieradz, Zduńska Wola, Szczecinek, Bolesławiec, Świdnik, Kwidzyn, Malbork, Grodzisk Mazowiecki, Nowa Sól, Wołomin, Oświęcim.

## Що лишилося

261 місто, від Knurów (34 920 мешканців) до Parczew (10 030), у порядку населення. З ночі 3 січня робот збирає до 30 міст за ніч, тобто приблизно 9 ночей. Після кожної ночі треба переглянути нові фото й нові міста зі станом, відмінним від `verified`; старих не чіпати.

## Поточний стан

Запити до бази лише читають.

Скільки лишилося і які:

```sql
select name, population, state, attempts, error from autopilot_cities q
where not exists (select 1 from cities c where lower(c.name) = lower(q.name))
order by population desc;
```

Міста з кількістю районів, цін і фото та ті, що чекають на перевірку (`data_state` не `verified`):

```sql
select c.name, c.data_state, c.is_available, c.created_at::date as added, count(*) as districts,
  count(f.average_sale_price_sqm) as with_sale, count(f.average_rent_price) as with_rent,
  count(*) filter (where exists (select 1 from district_photos p where p.district_id = d.id)) as with_photo,
  count(*) filter (where exists (select 1 from district_photo_candidates p where p.district_id = d.id and p.state = 'waiting')) as photos_to_check
from cities c join districts d on d.city_id = c.id left join district_filter_data f on f.district_id = d.id
group by c.id order by added desc, c.name;
```

Зауваження самого робота: `select name, problems from autopilot_cities where problems <> '[]'::jsonb;`

Як працює робот і як виправити місто: [PARSER-SERVER.uk.md](PARSER-SERVER.uk.md). Після перевірки нових міст оновіть дату й таблиці в цьому файлі.
