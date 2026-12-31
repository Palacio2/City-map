-- The button that makes a district report with the realtor's logo.
insert into public.translations as t(translation_key, uk, en, pl) values
  ('district.actions.branded_pdf', 'PDF з вашим логотипом', 'PDF with your logo', 'PDF z Twoim logo')
on conflict(translation_key) do update set uk=excluded.uk,en=excluded.en,pl=excluded.pl;

-- The name of the site is KVARTAL. The terms and the policy keep their wording: they change only with LEGAL_VERSION.
update public.translations set uk=replace(uk,'Kvartal','KVARTAL'), en=replace(en,'Kvartal','KVARTAL'), pl=replace(pl,'Kvartal','KVARTAL')
where translation_key not in ('terms.sections', 'privacy.sections') and concat(uk, en, pl) like '%Kvartal%';
