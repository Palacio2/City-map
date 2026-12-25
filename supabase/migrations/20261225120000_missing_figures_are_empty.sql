-- A figure that no source gave was stored as zero, so the site showed a salary of 0 zł. Now it stays empty.
alter table public.district_filter_data
  alter column average_rent_price drop default,
  alter column average_sale_price_sqm drop default,
  alter column average_property_price drop default,
  alter column average_salary drop default,
  alter column unemployment_rate drop default;

update public.district_filter_data set
  average_rent_price=nullif(average_rent_price,0),
  average_sale_price_sqm=nullif(average_sale_price_sqm,0),
  average_property_price=nullif(average_property_price,0),
  average_salary=nullif(average_salary,0),
  unemployment_rate=nullif(unemployment_rate,0)
where 0 in (average_rent_price,average_sale_price_sqm,average_property_price,average_salary,unemployment_rate);
