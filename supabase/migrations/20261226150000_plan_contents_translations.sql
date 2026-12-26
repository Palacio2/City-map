-- Texts of the plan contents on the free access page.
insert into public.translations as t(translation_key, uk, en, pl) values
  ('early_access.plans_may_change', 'Склад тарифів може трохи змінитися до запуску. Поки їх немає, усе це безкоштовно.', 'The plans may change a little before the launch. Until then all of this is free.', 'Zawartość planów może się nieco zmienić przed startem. Do tego czasu wszystko jest bezpłatne.'),
  ('early_access.term.premium', 'на місяць', 'for a month', 'na miesiąc'),
  ('early_access.term.realtor', 'на місяць', 'for a month', 'na miesiąc'),
  ('early_access.term.weekly', 'на тиждень', 'for a week', 'na tydzień'),
  ('subscription.features.ai_assistant', 'AI помічник з вибору району', 'AI assistant for choosing a district', 'Asystent AI do wyboru dzielnicy')
on conflict(translation_key) do update set uk=excluded.uk,en=excluded.en,pl=excluded.pl;
