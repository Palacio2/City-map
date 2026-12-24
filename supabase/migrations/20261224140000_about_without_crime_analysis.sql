-- The site has no crime data, so the "About" page no longer promises an analysis of it.
update public.translations set
  uk = replace(uk, '{"title":"Безпека","text":"Детальний аналіз криміногенної ситуації в кожному районі."},', ''),
  en = replace(en, '{"title":"Safety","text":"Detailed analysis of the crime situation in each district."},', ''),
  pl = replace(pl, '{"title":"Bezpieczeństwo","text":"Szczegółowa analiza sytuacji kryminalnej w każdej dzielnicy."},', '')
where translation_key = 'about.features';
