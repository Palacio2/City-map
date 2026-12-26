-- Text of the contact form for a spam check that did not load.
insert into public.translations as t(translation_key, uk, en, pl) values
  ('contacts.errors.check_failed', 'Не вдалося завантажити перевірку від спаму. Напишіть нам на email.', 'The spam check did not load. Please write to us by email.', 'Nie udało się wczytać ochrony przed spamem. Napisz do nas e-mail.')
on conflict(translation_key) do update set uk=excluded.uk,en=excluded.en,pl=excluded.pl;
