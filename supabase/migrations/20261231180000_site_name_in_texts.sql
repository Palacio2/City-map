-- The name of the site is KVARTAL. (with the dot of the logo in page titles, without it inside a sentence).
-- The terms and the privacy policy keep their wording: they change only together with LEGAL_VERSION.
update public.translations set
  uk = replace(regexp_replace(uk, '\| Kvartal($|")', '| KVARTAL.\1', 'g'), 'Kvartal', 'KVARTAL'),
  en = replace(regexp_replace(en, '\| Kvartal($|")', '| KVARTAL.\1', 'g'), 'Kvartal', 'KVARTAL'),
  pl = replace(regexp_replace(pl, '\| Kvartal($|")', '| KVARTAL.\1', 'g'), 'Kvartal', 'KVARTAL')
where translation_key not in ('terms.sections', 'privacy.sections')
  and concat_ws(' ', uk, en, pl) like '%Kvartal%';
