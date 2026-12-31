-- The button that makes a district report with the realtor's logo.
insert into public.translations as t(translation_key, uk, en, pl) values
  ('district.actions.branded_pdf', 'PDF з вашим логотипом', 'PDF with your logo', 'PDF z Twoim logo')
on conflict(translation_key) do update set uk=excluded.uk,en=excluded.en,pl=excluded.pl;
