-- Sale prices come from the state register RCN instead of Otodom listings.
update public.fields_config set source_type = 'rcn', parser_config = '{}'::jsonb
  where field_code = 'average_sale_price_sqm';
-- GUS publishes neither: density follows the district's own population, utility costs were derived from salaries.
update public.fields_config set source_type = 'manual', parser_config = '{}'::jsonb
  where field_code in ('population_density', 'utilities_cost_per_sqm');
