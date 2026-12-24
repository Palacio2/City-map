-- Structure of the public schema on 2026-12-22, before 20261222120000. No rows. Read only by lib/full-schema.mjs.
-- tables
create table public.activity_event_limits(user_id uuid not null, event_kind text not null, minute_started_at timestamp with time zone not null, minute_count integer not null default 0, activity_day date not null, day_count integer not null default 0, last_signature text, last_accepted_at timestamp with time zone);
create table public.admin_profiles(user_id uuid not null, role text not null default 'user'::text, assigned_cities uuid[] default '{}'::uuid[], created_at timestamp with time zone default now(), updated_at timestamp with time zone default now(), allowed_tabs text[] default '{dashboard}'::text[]);
create table public.admin_promo_operations(operation_key text not null, actor_id uuid not null, action text not null, payload jsonb not null, created_at timestamp with time zone not null default now(), result jsonb, completed_at timestamp with time zone, last_checked_at timestamp with time zone);
create table public.admin_user_deletions(target_user_id uuid not null, requested_by uuid not null, requested_at timestamp with time zone not null default now(), completed_at timestamp with time zone);
create table public.ai_request_usage(user_id uuid not null, window_start timestamp with time zone not null, window_seconds integer not null, request_count integer not null default 0);
create table public.ai_system_logs(id uuid not null default gen_random_uuid(), user_id uuid, user_email text, log_type text not null default 'chat'::text, prompt text, response text, system_action text, created_at timestamp with time zone default now());
create table public.audit_logs(id uuid not null default gen_random_uuid(), admin_id uuid, action text not null, target_table text, record_id text, old_data jsonb, new_data jsonb, created_at timestamp with time zone default now());
create table public.billing_account_deletions(user_id uuid not null, requested_by uuid not null, requested_at timestamp with time zone not null default now(), checkout_snapshot jsonb, subscription_snapshot jsonb not null, cancellation_result jsonb, cancellation_recorded_at timestamp with time zone);
create table public.billing_checkout_state(user_id uuid not null, customer_id text, attempt_id uuid not null default gen_random_uuid(), attempt_created_at timestamp with time zone not null default now(), plan_key text not null, price_id text not null, promotion_id text, session_id text, lease_token uuid, lease_until timestamp with time zone);
create table public.cities(id uuid not null default gen_random_uuid(), name text not null, country_id uuid not null, is_available boolean not null default true, created_at timestamp with time zone not null default now());
create table public.city_population_totals(city_id uuid not null, population bigint not null, updated_at timestamp with time zone not null default now());
create table public.contact_request_limits(id bigint not null, email_hash text not null, user_id uuid, created_at timestamp with time zone not null default now());
create table public.contacts_messages(id uuid not null default uuid_generate_v4(), name text, email text not null, message text not null, created_at timestamp with time zone not null default now(), type text default 'contact'::text, user_id uuid, page_url text, screenshot_url text, browser_info text, screen_size text, status text default 'new'::text, consent_accepted boolean default true);
create table public.countries(id uuid not null default gen_random_uuid(), name text not null, is_available boolean not null default true, created_at timestamp with time zone not null default now());
create table public.deleted_billing_subscriptions(subscription_id text not null, user_id uuid not null, latest_record jsonb, updated_at timestamp with time zone not null default now());
create table public.district_comments(id uuid not null default gen_random_uuid(), district_id uuid not null, user_id uuid not null, content text not null, rating integer not null default 5, is_hidden boolean default false, created_at timestamp with time zone default now(), updated_at timestamp with time zone default now());
create table public.district_filter_data(id uuid not null default gen_random_uuid(), district_id uuid not null, is_active boolean not null default true, data_source text, created_at timestamp with time zone not null default now(), last_updated timestamp with time zone not null default now(), data_updated_at timestamp with time zone, population integer default 0, population_density integer default 0, average_property_price numeric(10,2) default 0, average_rent_price numeric(10,2) default 0, average_sale_price_sqm numeric(10,2) default 0, average_salary numeric default 0, unemployment_rate numeric default 0, kindergartens_count integer default 0, schools_count integer default 0, universities_count integer default 0, education_rating numeric(3,1) default 0, hospitals_count integer default 0, clinics_count integer default 0, pharmacies_count integer default 0, medicine_rating numeric(3,1) default 0, bus_stops_count integer default 0, tram_stops_count integer default 0, metro_stations_count integer default 0, parking_spots_count integer default 0, bike_lanes_km numeric(6,2) default 0, bike_rental_stations_count integer default 0, ev_charging_stations_count integer default 0, transport_average_distance_m integer default 0, transport_frequency text default 'medium'::text, transport_rating numeric(3,1) default 0, police_stations_count integer default 0, cctv_count integer default 0, street_lighting_rating numeric(3,1) default 0, crime_level numeric(3,1) default 0, safety_rating numeric(3,1) default 0, gyms_count integer default 0, outdoor_gyms_count integer default 0, swimming_pools_count integer default 0, sports_facilities_count integer default 0, parks_count integer default 0, green_spaces_percent numeric(4,2) default 0, average_park_size_sqm numeric(10,2) default 0, playgrounds_count integer default 0, cafes_restaurants_count integer default 0, cinemas_count integer default 0, theaters_count integer default 0, museums_count integer default 0, libraries_count integer default 0, churches_count integer default 0, social_rating numeric(3,1) default 0, grocery_stores_count integer default 0, markets_count integer default 0, shopping_malls_count integer default 0, banks_atms_count integer default 0, post_offices_count integer default 0, parcel_lockers_count integer default 0, coworking_spaces_count integer default 0, beauty_salons_count integer default 0, pet_stores_count integer default 0, vet_clinics_count integer default 0, commerce_rating numeric(3,1) default 0, has_water_supply boolean default true, has_heating boolean default true, has_electricity boolean default true, has_gas_supply boolean default true, has_waste_removal boolean default true, utilities_cost_per_sqm numeric(8,2) default 0, utilities_quality_rating numeric(3,1) default 0, air_quality text default 'medium'::text, pet_store integer default 0, economics_rating numeric default 0.0, sports_rating numeric default 0.0, culture_leisure_rating numeric default 0.0, security_rating numeric default 0.0, district_area_sqm numeric, residential_area_sqm numeric, city_population numeric);
create table public.district_geo_data(id uuid not null default gen_random_uuid(), district_id uuid not null, geojson jsonb, poi_data jsonb, created_at timestamp with time zone not null default now(), updated_at timestamp with time zone not null default now());
create table public.district_photos(id uuid not null default gen_random_uuid(), district_id uuid not null, photo_url text not null, description text, is_main boolean not null default false, created_at timestamp with time zone not null default now(), updated_at timestamp with time zone not null default now());
create table public.districts(id uuid not null default gen_random_uuid(), name text not null, city_id uuid not null, is_available boolean not null default true, created_at timestamp with time zone not null default now(), updated_at timestamp with time zone not null default now());
create table public.favorite_districts(id uuid not null default gen_random_uuid(), user_id uuid not null, district_id uuid not null, created_at timestamp with time zone not null default now());
create table public.feedback_deletion_jobs(message_id uuid not null, screenshot_url text not null, created_at timestamp with time zone not null default now(), last_attempt_at timestamp with time zone);
create table public.field_groups(id character varying(50) not null, label_key character varying(100) not null, icon character varying(10), bg_color character varying(20), sort_order integer default 0);
create table public.fields_config(id uuid not null default gen_random_uuid(), field_code text not null, admin_label text not null, data_type text not null, ui_group text not null, source_type text not null, osm_key text, osm_value text, is_active boolean default true, created_at timestamp with time zone default now(), icon text default '📍'::text, parser_config jsonb default '{}'::jsonb, ui_component character varying(50) default 'input_number'::character varying, is_visible_table boolean default true, is_visible_form boolean default true, sort_order integer default 0, is_premium boolean default false, is_realtor_only boolean default false);
create table public.global_notifications(id uuid not null default gen_random_uuid(), message text not null, type text default 'info'::text, is_active boolean default false, created_at timestamp with time zone default now(), created_by uuid);
create table public.manual_gift_operations(request_id uuid not null, actor_id uuid not null, target_id uuid not null, action text not null, plan text, days integer, result jsonb not null, created_at timestamp with time zone not null default now());
create table public.parser_jobs(id uuid not null default gen_random_uuid(), city_name text not null, status text not null default 'pending'::text, progress integer default 0, config jsonb default '{}'::jsonb, error_message text, started_at timestamp with time zone, completed_at timestamp with time zone, created_at timestamp with time zone default now(), results jsonb, logs jsonb default '[]'::jsonb, lease_token uuid, lease_until timestamp with time zone);
create table public.scraper_rules(id uuid not null default gen_random_uuid(), country_code text not null, platform text not null, type text not null, item_selector text not null, price_regex text not null, sqm_regex text, min_price numeric default 0, max_price numeric default 999999999, min_sqm numeric default 0, max_sqm numeric default 99999, is_active boolean default true, created_at timestamp with time zone default now());
create table public.stripe_subscription_locks(subscription_id text not null, lease_token uuid, lease_until timestamp with time zone);
create table public.stripe_webhook_receipts(event_id text not null, subscription_id text not null, event_type text not null, processed_at timestamp with time zone not null default now());
create table public.translations(translation_key text not null, uk text, pl text, en text, updated_at timestamp with time zone default now());
create table public.user_activity_logs(id uuid not null default gen_random_uuid(), user_id uuid, activity_date date default CURRENT_DATE, searches_count integer default 0, comparisons_count integer default 0);
create table public.user_comparison_history(id uuid not null default gen_random_uuid(), user_id uuid not null, districts_data jsonb not null, created_at timestamp with time zone default now());
create table public.user_district_visits(id uuid not null default gen_random_uuid(), user_id uuid, district_id uuid, visit_count integer default 1, last_visited_at timestamp with time zone default now(), district_data jsonb);
create table public.user_stats(id uuid not null default gen_random_uuid(), user_id uuid not null, saved_districts_count integer default 0, comparison_count integer default 0, total_time_seconds integer default 0, last_active timestamp with time zone default now(), created_at timestamp with time zone default now(), updated_at timestamp with time zone default now(), is_terms_accepted boolean default false, terms_accepted_at timestamp with time zone, viewed_districts_count integer default 0, favorite_district jsonb);
create table public.user_subscriptions(id uuid not null default uuid_generate_v4(), user_id uuid, plan_name text not null, status text not null, starts_at timestamp with time zone default now(), ends_at timestamp with time zone, payment_id text, created_at timestamp with time zone default now(), cancelled_at timestamp with time zone, amount numeric(10,2) default 0, cancel_at timestamp with time zone);
create table public.user_time_receipts(user_id uuid not null, last_recorded_at timestamp with time zone not null);
create table public.user_tracked_districts(id uuid not null default gen_random_uuid(), user_id uuid not null default auth.uid(), country text not null, city text not null, district text not null, created_at timestamp with time zone default now(), district_id uuid);
-- constraints
alter table activity_event_limits add constraint activity_event_limits_event_kind_check CHECK ((event_kind = ANY (ARRAY['visit'::text, 'comparison'::text])));
alter table activity_event_limits add constraint activity_event_limits_pkey PRIMARY KEY (user_id, event_kind);
alter table admin_profiles add constraint admin_profiles_pkey PRIMARY KEY (user_id);
alter table admin_profiles add constraint admin_profiles_role_check CHECK ((role = ANY (ARRAY['user'::text, 'admin'::text, 'super_admin'::text, 'moderator'::text])));
alter table admin_promo_operations add constraint admin_promo_operations_action_check CHECK ((action = ANY (ARRAY['create_promo'::text, 'delete_promo'::text])));
alter table admin_promo_operations add constraint admin_promo_operations_pkey PRIMARY KEY (operation_key);
alter table admin_user_deletions add constraint admin_user_deletions_pkey PRIMARY KEY (target_user_id);
alter table ai_request_usage add constraint ai_request_usage_pkey PRIMARY KEY (user_id, window_seconds, window_start);
alter table ai_request_usage add constraint ai_request_usage_request_count_check CHECK ((request_count >= 0));
alter table ai_request_usage add constraint ai_request_usage_window_seconds_check CHECK ((window_seconds = ANY (ARRAY[3600, 86400])));
alter table ai_system_logs add constraint ai_system_logs_pkey PRIMARY KEY (id);
alter table audit_logs add constraint audit_logs_pkey PRIMARY KEY (id);
alter table billing_account_deletions add constraint billing_account_deletions_pkey PRIMARY KEY (user_id);
alter table billing_checkout_state add constraint billing_checkout_state_customer_id_key UNIQUE (customer_id);
alter table billing_checkout_state add constraint billing_checkout_state_pkey PRIMARY KEY (user_id);
alter table billing_checkout_state add constraint billing_checkout_state_plan_key_check CHECK ((plan_key = ANY (ARRAY['weekly'::text, 'premium'::text, 'realtor'::text])));
alter table billing_checkout_state add constraint billing_checkout_state_promotion_id_check CHECK ((promotion_id ~ '^promo_[A-Za-z0-9]+$'::text));
alter table billing_checkout_state add constraint billing_checkout_state_session_id_key UNIQUE (session_id);
alter table cities add constraint cities_name_country_id_key UNIQUE (name, country_id);
alter table cities add constraint cities_pkey PRIMARY KEY (id);
alter table city_population_totals add constraint city_population_totals_pkey PRIMARY KEY (city_id);
alter table city_population_totals add constraint city_population_totals_population_check CHECK ((population >= 0));
alter table contact_request_limits add constraint contact_request_limits_pkey PRIMARY KEY (id);
alter table contacts_messages add constraint contacts_messages_pkey PRIMARY KEY (id);
alter table countries add constraint countries_name_key UNIQUE (name);
alter table countries add constraint countries_pkey PRIMARY KEY (id);
alter table deleted_billing_subscriptions add constraint deleted_billing_subscriptions_pkey PRIMARY KEY (subscription_id);
alter table district_comments add constraint district_comments_pkey PRIMARY KEY (id);
alter table district_comments add constraint district_comments_rating_check CHECK (((rating >= 1) AND (rating <= 5)));
alter table district_comments add constraint release_comment_length CHECK (((char_length(btrim(content)) >= 1) AND (char_length(btrim(content)) <= 5000))) NOT VALID;
alter table district_filter_data add constraint district_filter_data_district_id_key UNIQUE (district_id);
alter table district_filter_data add constraint district_filter_data_pkey PRIMARY KEY (id);
alter table district_filter_data add constraint district_filter_data_transport_frequency_check CHECK ((transport_frequency = ANY (ARRAY['low'::text, 'medium'::text, 'high'::text])));
alter table district_geo_data add constraint district_geo_data_district_id_key UNIQUE (district_id);
alter table district_geo_data add constraint district_geo_data_pkey PRIMARY KEY (id);
alter table district_photos add constraint district_photos_district_id_key UNIQUE (district_id);
alter table district_photos add constraint district_photos_pkey PRIMARY KEY (id);
alter table districts add constraint districts_name_city_id_key UNIQUE (name, city_id);
alter table districts add constraint districts_pkey PRIMARY KEY (id);
alter table favorite_districts add constraint favorite_districts_pkey PRIMARY KEY (id);
alter table favorite_districts add constraint favorite_districts_user_district_unique UNIQUE (user_id, district_id);
alter table feedback_deletion_jobs add constraint feedback_deletion_jobs_pkey PRIMARY KEY (message_id);
alter table field_groups add constraint field_groups_pkey PRIMARY KEY (id);
alter table fields_config add constraint fields_config_field_code_key UNIQUE (field_code);
alter table fields_config add constraint fields_config_pkey PRIMARY KEY (id);
alter table fields_config add constraint release_field_code_valid CHECK (((field_code ~ '^[a-z][a-z0-9_]*$'::text) AND (is_active IS NOT NULL) AND (is_premium IS NOT NULL) AND (is_realtor_only IS NOT NULL)));
alter table global_notifications add constraint global_notifications_pkey PRIMARY KEY (id);
alter table global_notifications add constraint global_notifications_type_check CHECK ((type = ANY (ARRAY['info'::text, 'warning'::text, 'success'::text, 'error'::text])));
alter table manual_gift_operations add constraint manual_gift_operations_action_check CHECK ((action = ANY (ARRAY['grant_subscription'::text, 'revoke_gift'::text])));
alter table manual_gift_operations add constraint manual_gift_operations_pkey PRIMARY KEY (request_id);
alter table parser_jobs add constraint parser_jobs_pkey PRIMARY KEY (id);
alter table scraper_rules add constraint scraper_rules_pkey PRIMARY KEY (id);
alter table stripe_subscription_locks add constraint stripe_subscription_locks_pkey PRIMARY KEY (subscription_id);
alter table stripe_webhook_receipts add constraint stripe_webhook_receipts_pkey PRIMARY KEY (event_id);
alter table translations add constraint translations_pkey PRIMARY KEY (translation_key);
alter table user_activity_logs add constraint user_activity_logs_pkey PRIMARY KEY (id);
alter table user_activity_logs add constraint user_activity_logs_user_id_activity_date_key UNIQUE (user_id, activity_date);
alter table user_comparison_history add constraint user_comparison_history_pkey PRIMARY KEY (id);
alter table user_district_visits add constraint user_district_visits_pkey PRIMARY KEY (id);
alter table user_district_visits add constraint user_district_visits_user_id_district_id_key UNIQUE (user_id, district_id);
alter table user_stats add constraint user_stats_pkey PRIMARY KEY (id);
alter table user_stats add constraint user_stats_user_id_key UNIQUE (user_id);
alter table user_subscriptions add constraint check_subscription_status CHECK ((status = ANY (ARRAY['active'::text, 'canceled'::text, 'incomplete'::text, 'incomplete_expired'::text, 'past_due'::text, 'trialing'::text, 'unpaid'::text, 'paused'::text])));
alter table user_subscriptions add constraint user_subscriptions_payment_id_key UNIQUE (payment_id);
alter table user_subscriptions add constraint user_subscriptions_pkey PRIMARY KEY (id);
alter table user_time_receipts add constraint user_time_receipts_pkey PRIMARY KEY (user_id);
alter table user_tracked_districts add constraint user_tracked_districts_pkey PRIMARY KEY (id);
alter table user_tracked_districts add constraint user_tracked_districts_user_id_district_id_key UNIQUE (user_id, district_id);
alter table activity_event_limits add constraint activity_event_limits_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
alter table admin_profiles add constraint admin_profiles_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
alter table ai_request_usage add constraint ai_request_usage_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
alter table ai_system_logs add constraint ai_system_logs_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
alter table audit_logs add constraint audit_logs_admin_id_fkey FOREIGN KEY (admin_id) REFERENCES auth.users(id) ON DELETE SET NULL;
alter table billing_checkout_state add constraint billing_checkout_state_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
alter table cities add constraint cities_country_id_fkey FOREIGN KEY (country_id) REFERENCES countries(id) ON DELETE CASCADE;
alter table city_population_totals add constraint city_population_totals_city_id_fkey FOREIGN KEY (city_id) REFERENCES cities(id) ON DELETE CASCADE;
alter table contacts_messages add constraint contacts_messages_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id);
alter table district_comments add constraint district_comments_district_id_fkey FOREIGN KEY (district_id) REFERENCES districts(id) ON DELETE CASCADE;
alter table district_comments add constraint district_comments_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
alter table district_filter_data add constraint district_filter_data_district_id_fkey FOREIGN KEY (district_id) REFERENCES districts(id) ON DELETE CASCADE;
alter table district_geo_data add constraint district_geo_data_district_id_fkey FOREIGN KEY (district_id) REFERENCES districts(id) ON DELETE CASCADE;
alter table district_photos add constraint district_photos_district_id_fkey FOREIGN KEY (district_id) REFERENCES districts(id) ON DELETE CASCADE;
alter table districts add constraint districts_city_id_fkey FOREIGN KEY (city_id) REFERENCES cities(id) ON DELETE CASCADE;
alter table favorite_districts add constraint favorite_districts_district_id_fkey FOREIGN KEY (district_id) REFERENCES districts(id) ON DELETE CASCADE;
alter table favorite_districts add constraint favorite_districts_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
alter table global_notifications add constraint global_notifications_created_by_fkey FOREIGN KEY (created_by) REFERENCES auth.users(id);
alter table user_activity_logs add constraint user_activity_logs_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
alter table user_comparison_history add constraint user_comparison_history_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
alter table user_district_visits add constraint user_district_visits_district_id_fkey FOREIGN KEY (district_id) REFERENCES districts(id) ON DELETE CASCADE;
alter table user_district_visits add constraint user_district_visits_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
alter table user_stats add constraint user_stats_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
alter table user_subscriptions add constraint user_subscriptions_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
alter table user_time_receipts add constraint user_time_receipts_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
alter table user_tracked_districts add constraint user_tracked_districts_district_id_fkey FOREIGN KEY (district_id) REFERENCES districts(id) ON DELETE CASCADE;
alter table user_tracked_districts add constraint user_tracked_districts_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id);
-- indexes
CREATE INDEX IF NOT EXISTS ai_logs_created_at_idx ON public.ai_system_logs USING btree (created_at DESC);
CREATE INDEX IF NOT EXISTS cities_country_name_idx ON public.cities USING btree (country_id, name);
CREATE INDEX IF NOT EXISTS cities_name_idx ON public.cities USING btree (name);
CREATE INDEX IF NOT EXISTS contact_request_limits_created_idx ON public.contact_request_limits USING btree (created_at);
CREATE INDEX IF NOT EXISTS countries_name_available_idx ON public.countries USING btree (name, is_available);
CREATE INDEX IF NOT EXISTS countries_name_idx ON public.countries USING btree (name);
CREATE INDEX IF NOT EXISTS district_filter_data_district_id_idx ON public.district_filter_data USING btree (district_id);
CREATE INDEX IF NOT EXISTS district_filter_data_education_rating_idx ON public.district_filter_data USING btree (education_rating);
CREATE INDEX IF NOT EXISTS district_filter_data_is_active_idx ON public.district_filter_data USING btree (is_active);
CREATE INDEX IF NOT EXISTS district_filter_data_safety_rating_idx ON public.district_filter_data USING btree (safety_rating);
CREATE INDEX IF NOT EXISTS district_filter_data_transport_rating_idx ON public.district_filter_data USING btree (transport_rating);
CREATE INDEX IF NOT EXISTS district_geo_data_district_id_idx ON public.district_geo_data USING btree (district_id);
CREATE INDEX IF NOT EXISTS district_photos_created_at_idx ON public.district_photos USING btree (created_at DESC);
CREATE INDEX IF NOT EXISTS districts_available_idx ON public.districts USING btree (is_available);
CREATE INDEX IF NOT EXISTS districts_city_available_idx ON public.districts USING btree (city_id, is_available);
CREATE INDEX IF NOT EXISTS districts_city_name_idx ON public.districts USING btree (city_id, name);
CREATE INDEX IF NOT EXISTS favorite_districts_created_at_idx ON public.favorite_districts USING btree (created_at DESC);
CREATE INDEX IF NOT EXISTS favorite_districts_district_id_idx ON public.favorite_districts USING btree (district_id);
CREATE INDEX IF NOT EXISTS favorite_districts_user_id_idx ON public.favorite_districts USING btree (user_id);
CREATE INDEX IF NOT EXISTS idx_admin_profiles_role ON public.admin_profiles USING btree (role);
CREATE INDEX IF NOT EXISTS idx_audit_logs_admin_id ON public.audit_logs USING btree (admin_id);
CREATE INDEX IF NOT EXISTS idx_user_subscriptions_latest ON public.user_subscriptions USING btree (user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_user_subscriptions_status ON public.user_subscriptions USING btree (status);
CREATE INDEX IF NOT EXISTS idx_user_subscriptions_user_created ON public.user_subscriptions USING btree (user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS user_stats_last_active_idx ON public.user_stats USING btree (last_active);
CREATE INDEX IF NOT EXISTS user_stats_user_id_idx ON public.user_stats USING btree (user_id);
CREATE UNIQUE INDEX IF NOT EXISTS activity_event_limits_pkey ON public.activity_event_limits USING btree (user_id, event_kind);
CREATE UNIQUE INDEX IF NOT EXISTS admin_profiles_pkey ON public.admin_profiles USING btree (user_id);
CREATE UNIQUE INDEX IF NOT EXISTS admin_promo_operations_pkey ON public.admin_promo_operations USING btree (operation_key);
CREATE UNIQUE INDEX IF NOT EXISTS admin_user_deletions_pkey ON public.admin_user_deletions USING btree (target_user_id);
CREATE UNIQUE INDEX IF NOT EXISTS ai_request_usage_pkey ON public.ai_request_usage USING btree (user_id, window_seconds, window_start);
CREATE UNIQUE INDEX IF NOT EXISTS ai_system_logs_pkey ON public.ai_system_logs USING btree (id);
CREATE UNIQUE INDEX IF NOT EXISTS audit_logs_pkey ON public.audit_logs USING btree (id);
CREATE UNIQUE INDEX IF NOT EXISTS billing_account_deletions_pkey ON public.billing_account_deletions USING btree (user_id);
CREATE UNIQUE INDEX IF NOT EXISTS billing_checkout_state_customer_id_key ON public.billing_checkout_state USING btree (customer_id);
CREATE UNIQUE INDEX IF NOT EXISTS billing_checkout_state_pkey ON public.billing_checkout_state USING btree (user_id);
CREATE UNIQUE INDEX IF NOT EXISTS billing_checkout_state_session_id_key ON public.billing_checkout_state USING btree (session_id);
CREATE UNIQUE INDEX IF NOT EXISTS cities_name_country_id_key ON public.cities USING btree (name, country_id);
CREATE UNIQUE INDEX IF NOT EXISTS cities_pkey ON public.cities USING btree (id);
CREATE UNIQUE INDEX IF NOT EXISTS city_population_totals_pkey ON public.city_population_totals USING btree (city_id);
CREATE UNIQUE INDEX IF NOT EXISTS contact_request_limits_pkey ON public.contact_request_limits USING btree (id);
CREATE UNIQUE INDEX IF NOT EXISTS contacts_messages_pkey ON public.contacts_messages USING btree (id);
CREATE UNIQUE INDEX IF NOT EXISTS countries_name_key ON public.countries USING btree (name);
CREATE UNIQUE INDEX IF NOT EXISTS countries_pkey ON public.countries USING btree (id);
CREATE UNIQUE INDEX IF NOT EXISTS deleted_billing_subscriptions_pkey ON public.deleted_billing_subscriptions USING btree (subscription_id);
CREATE UNIQUE INDEX IF NOT EXISTS district_comments_pkey ON public.district_comments USING btree (id);
CREATE UNIQUE INDEX IF NOT EXISTS district_filter_data_district_id_key ON public.district_filter_data USING btree (district_id);
CREATE UNIQUE INDEX IF NOT EXISTS district_filter_data_pkey ON public.district_filter_data USING btree (id);
CREATE UNIQUE INDEX IF NOT EXISTS district_geo_data_district_id_key ON public.district_geo_data USING btree (district_id);
CREATE UNIQUE INDEX IF NOT EXISTS district_geo_data_pkey ON public.district_geo_data USING btree (id);
CREATE UNIQUE INDEX IF NOT EXISTS district_photos_district_id_key ON public.district_photos USING btree (district_id);
CREATE UNIQUE INDEX IF NOT EXISTS district_photos_pkey ON public.district_photos USING btree (id);
CREATE UNIQUE INDEX IF NOT EXISTS districts_name_city_id_key ON public.districts USING btree (name, city_id);
CREATE UNIQUE INDEX IF NOT EXISTS districts_pkey ON public.districts USING btree (id);
CREATE UNIQUE INDEX IF NOT EXISTS favorite_districts_pkey ON public.favorite_districts USING btree (id);
CREATE UNIQUE INDEX IF NOT EXISTS favorite_districts_user_district_unique ON public.favorite_districts USING btree (user_id, district_id);
CREATE UNIQUE INDEX IF NOT EXISTS feedback_deletion_jobs_pkey ON public.feedback_deletion_jobs USING btree (message_id);
CREATE UNIQUE INDEX IF NOT EXISTS field_groups_pkey ON public.field_groups USING btree (id);
CREATE UNIQUE INDEX IF NOT EXISTS fields_config_field_code_key ON public.fields_config USING btree (field_code);
CREATE UNIQUE INDEX IF NOT EXISTS fields_config_pkey ON public.fields_config USING btree (id);
CREATE UNIQUE INDEX IF NOT EXISTS global_notifications_pkey ON public.global_notifications USING btree (id);
CREATE UNIQUE INDEX IF NOT EXISTS manual_gift_operations_pkey ON public.manual_gift_operations USING btree (request_id);
CREATE UNIQUE INDEX IF NOT EXISTS parser_jobs_pkey ON public.parser_jobs USING btree (id);
CREATE UNIQUE INDEX IF NOT EXISTS scraper_rules_pkey ON public.scraper_rules USING btree (id);
CREATE UNIQUE INDEX IF NOT EXISTS stripe_subscription_locks_pkey ON public.stripe_subscription_locks USING btree (subscription_id);
CREATE UNIQUE INDEX IF NOT EXISTS stripe_webhook_receipts_pkey ON public.stripe_webhook_receipts USING btree (event_id);
CREATE UNIQUE INDEX IF NOT EXISTS translations_pkey ON public.translations USING btree (translation_key);
CREATE UNIQUE INDEX IF NOT EXISTS unique_district_per_city ON public.districts USING btree (name, city_id);
CREATE UNIQUE INDEX IF NOT EXISTS user_activity_logs_pkey ON public.user_activity_logs USING btree (id);
CREATE UNIQUE INDEX IF NOT EXISTS user_activity_logs_user_id_activity_date_key ON public.user_activity_logs USING btree (user_id, activity_date);
CREATE UNIQUE INDEX IF NOT EXISTS user_comparison_history_pkey ON public.user_comparison_history USING btree (id);
CREATE UNIQUE INDEX IF NOT EXISTS user_district_visits_pkey ON public.user_district_visits USING btree (id);
CREATE UNIQUE INDEX IF NOT EXISTS user_district_visits_user_id_district_id_key ON public.user_district_visits USING btree (user_id, district_id);
CREATE UNIQUE INDEX IF NOT EXISTS user_stats_pkey ON public.user_stats USING btree (id);
CREATE UNIQUE INDEX IF NOT EXISTS user_stats_user_id_key ON public.user_stats USING btree (user_id);
CREATE UNIQUE INDEX IF NOT EXISTS user_subscriptions_payment_id_key ON public.user_subscriptions USING btree (payment_id);
CREATE UNIQUE INDEX IF NOT EXISTS user_subscriptions_pkey ON public.user_subscriptions USING btree (id);
CREATE UNIQUE INDEX IF NOT EXISTS user_time_receipts_pkey ON public.user_time_receipts USING btree (user_id);
CREATE UNIQUE INDEX IF NOT EXISTS user_tracked_districts_pkey ON public.user_tracked_districts USING btree (id);
CREATE UNIQUE INDEX IF NOT EXISTS user_tracked_districts_user_id_district_id_key ON public.user_tracked_districts USING btree (user_id, district_id);
-- functions
CREATE OR REPLACE FUNCTION public.activate_license(lookup_code text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
DECLARE
  license_record RECORD;
BEGIN
  -- 1. Шукаємо ліцензію за кодом
  SELECT * INTO license_record 
  FROM licenses 
  WHERE code = lookup_code;

  -- 2. Якщо код не знайдено або статус не 'active'
  IF NOT FOUND OR license_record.status != 'active' THEN
    RETURN jsonb_build_object('success', false, 'message', 'Invalid or inactive code');
  END IF;

  -- 3. (Опціонально) Якщо це перший вхід, фіксуємо дату активації
  IF license_record.activated_at IS NULL THEN
    UPDATE licenses 
    SET activated_at = NOW() 
    WHERE id = license_record.id;
  END IF;

  -- 4. Повертаємо успіх і дату закінчення дії
  RETURN jsonb_build_object(
    'success', true, 
    'expires_at', license_record.expires_at
  );
END;
$function$
;
CREATE OR REPLACE FUNCTION public.add_dynamic_column(col_name text, col_type text)
 RETURNS void
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
begin
  raise exception 'Runtime schema changes are disabled; use a migration'
    using errcode = '0A000';
end;
$function$
;
CREATE OR REPLACE FUNCTION public.admin_geography_action(p_actor uuid, p_action text, p_payload jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  profile public.admin_profiles; permissions text[]; city uuid; district uuid;
  item jsonb; result jsonb; created jsonb; changed uuid[] := '{}';
  label text; target text; record text; matches integer; n integer := 0;
begin
  if p_payload is null or jsonb_typeof(p_payload) <> 'object' then raise exception 'Invalid geography payload'; end if;
  select * into profile from public.admin_profiles where user_id=p_actor for update;
  if not found or profile.role is null or profile.role not in ('admin','super_admin') then raise exception 'Forbidden: Admin required' using errcode='42501'; end if;
  permissions := case p_action
    when 'create_country' then array['manual.create.country']
    when 'create_city' then array['manual.create.city']
    when 'create_district' then array['manual.create.district']
    when 'create_districts' then array['manual.create.district','parser.create_districts']
    when 'delete_city' then array['manual.delete']
    when 'delete_district' then array['manual.delete','parser.delete_districts']
    when 'import_geojson' then array['manual.gis','parser.import_geojson']
    when 'delete_country' then array[]::text[]
    else null end;
  if permissions is null then raise exception 'Invalid geography action'; end if;
  if profile.role <> 'super_admin' and (p_action='delete_country' or not(coalesce(profile.allowed_tabs,'{}') && permissions)) then
    raise exception 'Forbidden: Missing geography permission' using errcode='42501';
  end if;

  if p_action in ('create_district','create_districts','import_geojson') then city := (p_payload->>'cityId')::uuid;
  elsif p_action='delete_city' then city := (p_payload->>'id')::uuid;
  elsif p_action='delete_district' then
    district := (p_payload->>'districtId')::uuid;
    select city_id into city from public.districts where id=district;
    if not found then raise exception 'District not found'; end if;
  end if;
  if p_action in ('create_district','create_districts','import_geojson','delete_city','delete_district') then
    if city is null or (profile.role <> 'super_admin' and not(city=any(coalesce(profile.assigned_cities,'{}')))) then
      raise exception 'Forbidden: City outside assigned scope' using errcode='42501';
    end if;
    perform pg_advisory_xact_lock(hashtextextended('city-population:'||city::text,0));
    perform 1 from public.cities where id=city;
    if not found then raise exception 'City not found'; end if;
  end if;

  if p_action in ('create_country','create_city','create_district') then
    if jsonb_typeof(p_payload->'name') is distinct from 'string' then raise exception 'Invalid geography name'; end if;
    label := btrim(p_payload->>'name');
    if length(label) not between 1 and 200 then raise exception 'Invalid geography name'; end if;
  end if;

  if p_action='create_country' then
    insert into public.countries(name) values(label) returning to_jsonb(countries.*) into result;
    target := 'countries'; record := result->>'id';
  elsif p_action='create_city' then
    insert into public.cities(name,country_id) values(label,(p_payload->>'countryId')::uuid) returning to_jsonb(cities.*) into result;
    if profile.role <> 'super_admin' then
      update public.admin_profiles set assigned_cities=array_append(coalesce(assigned_cities,'{}'),(result->>'id')::uuid) where user_id=p_actor;
    end if;
    target := 'cities'; record := result->>'id';
  elsif p_action='create_district' then
    insert into public.districts(name,city_id) values(label,city) returning to_jsonb(districts.*) into result;
    target := 'districts'; record := result->>'id';
  elsif p_action='create_districts' then
    if jsonb_typeof(p_payload->'names') is distinct from 'array' or jsonb_array_length(p_payload->'names') not between 1 and 1000 then raise exception 'Invalid district names'; end if;
    for item in select value from jsonb_array_elements(p_payload->'names') loop
      label := btrim(item #>> '{}');
      if jsonb_typeof(item)<>'string' or length(label) not between 1 and 200 then raise exception 'Invalid district name'; end if;
      insert into public.districts(name,city_id) values(label,city)
        on conflict(name,city_id) do update set name=excluded.name returning to_jsonb(districts.*) into created;
      if result is null then result := created; end if;
      changed := array_append(changed,(created->>'id')::uuid);
    end loop;
    target := 'districts'; record := city::text;
  elsif p_action='delete_country' then
    -- Keep the same advisory-lock ordering as population updates.
    for city in select id from public.cities where country_id=(p_payload->>'id')::uuid order by id loop
      perform pg_advisory_xact_lock(hashtextextended('city-population:'||city::text,0));
    end loop;
    delete from public.countries where id=(p_payload->>'id')::uuid returning to_jsonb(countries.*) into created;
    if not found then raise exception 'Country not found'; end if;
    target := 'countries'; record := created->>'id'; result := '{"success":true}';
  elsif p_action='delete_city' then
    delete from public.cities where id=city returning to_jsonb(cities.*) into created;
    if not found then raise exception 'City not found'; end if;
    target := 'cities'; record := city::text; result := '{"success":true}';
  elsif p_action='delete_district' then
    delete from public.districts where id=district and city_id=city returning to_jsonb(districts.*) into created;
    if not found then raise exception 'District changed; retry'; end if;
    target := 'districts'; record := district::text; result := '{"success":true}';
  elsif p_action='import_geojson' then
    if jsonb_typeof(p_payload->'features') is distinct from 'array' or jsonb_array_length(p_payload->'features') > 1000 then raise exception 'Invalid GeoJSON batch'; end if;
    for item in select value from jsonb_array_elements(p_payload->'features') loop
      if jsonb_typeof(item->'name') is distinct from 'string' then raise exception 'Invalid GeoJSON name'; end if;
      select count(*), (array_agg(id order by id))[1] into matches,district from public.districts where city_id=city and lower(name)=lower(btrim(item->>'name'));
      if matches=0 then continue; end if;
      if matches>1 or district=any(changed) then raise exception 'Ambiguous or duplicate GeoJSON district'; end if;
      if jsonb_typeof(item->'geojson') is distinct from 'object' then raise exception 'Invalid GeoJSON'; end if;
      insert into public.district_geo_data(district_id,geojson) values(district,item->'geojson')
        on conflict(district_id) do update set geojson=excluded.geojson;
      changed := array_append(changed,district); n := n+1;
    end loop;
    target := 'district_geo_data'; record := city::text; result := jsonb_build_object('success',true,'count',n);
  end if;
  insert into public.audit_logs(admin_id,action,target_table,record_id,new_data)
    values(p_actor,p_action,target,record,jsonb_build_object('result',result,'changed_district_ids',changed,
      'deleted',case when p_action in ('delete_country','delete_city','delete_district') then created else null end));
  return result;
end $function$
;
CREATE OR REPLACE FUNCTION public.admin_terminate_user_sessions(p_actor uuid, p_target uuid)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare actor_role text; actor_tabs text[]; target_role text;
  session_count integer; token_count integer;
begin
  if p_actor is null or p_target is null then
    raise exception 'Actor and target required' using errcode='22023';
  end if;
  -- Serialize permission changes with this operation, in deterministic order.
  perform user_id from public.admin_profiles where user_id in (p_actor,p_target) order by user_id for share;
  select role,allowed_tabs into actor_role,actor_tabs from public.admin_profiles where user_id=p_actor;
  if actor_role is distinct from 'super_admin' and
    (actor_role is distinct from 'admin' or not ('users.terminate'=any(coalesce(actor_tabs,'{}')))) then
    raise exception 'Session termination permission required' using errcode='42501';
  end if;
  select role into target_role from public.admin_profiles where user_id=p_target;
  if target_role is not null and target_role not in ('user','admin','super_admin') then
    raise exception 'Invalid target permissions' using errcode='42501';
  end if;
  if target_role in ('admin','super_admin') and actor_role<>'super_admin' then
    raise exception 'Only super admin may manage administrators' using errcode='42501';
  end if;
  if not exists(select 1 from auth.users where id=p_target) then
    raise exception 'Target user not found' using errcode='P0002';
  end if;
  delete from auth.refresh_tokens where user_id=p_target::text;
  get diagnostics token_count = row_count;
  delete from auth.sessions where user_id=p_target;
  get diagnostics session_count = row_count;
  insert into public.audit_logs(admin_id,action,target_table,record_id,new_data)
    values(p_actor,'terminate_sessions','auth.users',p_target::text,
      jsonb_build_object('sessions_deleted',session_count,'refresh_tokens_deleted',token_count));
end $function$
;
CREATE OR REPLACE FUNCTION public.append_parser_logs(p_id uuid, p_token uuid, p_entries jsonb)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
  if jsonb_typeof(p_entries)<>'array' or jsonb_array_length(p_entries)>50 then raise exception 'Invalid log batch'; end if;
  perform 1 from public.parser_jobs where id=p_id and lease_token=p_token for update;
  if not found then raise exception 'Parser log lease mismatch'; end if;
  update public.parser_jobs set logs=(select coalesce(jsonb_agg(value order by ordinal),'[]') from
    (select value,ordinal from jsonb_array_elements(coalesce(logs,'[]')||p_entries) with ordinality t(value,ordinal)
      order by ordinal desc limit 2000) recent) where id=p_id;
end $function$
;
CREATE OR REPLACE FUNCTION public.audit_admin_row_mutation()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  headers jsonb := coalesce(nullif(current_setting('request.headers',true),'')::jsonb,'{}');
  claims jsonb := coalesce(nullif(current_setting('request.jwt.claims',true),'')::jsonb,'{}');
  actor uuid; old_row jsonb; new_row jsonb; row_id text; changed_keys jsonb;
begin
  if claims->>'role' is distinct from 'service_role' or headers->>'x-citymaps-admin-actor' is null then
    if tg_op='DELETE' then return old; else return new; end if;
  end if;
  actor := (headers->>'x-citymaps-admin-actor')::uuid;
  if not exists(select 1 from public.admin_profiles where user_id=actor and role in ('admin','super_admin')) then
    raise exception 'Active admin required for audit' using errcode='42501';
  end if;
  if tg_op <> 'INSERT' then old_row := to_jsonb(old); end if;
  if tg_op <> 'DELETE' then new_row := to_jsonb(new); end if;
  if tg_op='UPDATE' and old_row=new_row then return new; end if;
  row_id := coalesce(new_row->>'id',old_row->>'id',new_row->>'user_id',old_row->>'user_id',new_row->>'translation_key',old_row->>'translation_key');
  if row_id is null then raise exception 'Audit record identifier missing'; end if;
  select coalesce(jsonb_agg(key order by key),'[]') into changed_keys
    from jsonb_object_keys(coalesce(new_row,'{}') || coalesce(old_row,'{}')) key
    where (old_row->key) is distinct from (new_row->key);
  -- Record which fields changed without copying contact messages, tokens,
  -- configuration secrets or user content into a second retention store.
  insert into public.audit_logs(admin_id,action,target_table,record_id,new_data)
    values(actor,'admin_'||lower(tg_op),tg_table_name,row_id,
      jsonb_build_object('source','server_row_trigger','changed_fields',changed_keys));
  if tg_op='DELETE' then return old; else return new; end if;
end $function$
;
CREATE OR REPLACE FUNCTION public.audit_auth_user_deletion()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare requester uuid;
begin
  update public.admin_user_deletions set completed_at=now()
    where target_user_id=old.id and completed_at is null returning requested_by into requester;
  -- Auth requests do not provide the verified PostgREST actor context. Record
  -- observed deletion and its prior requester, never claim the latter executed it.
  insert into public.audit_logs(admin_id,action,target_table,record_id,new_data)
    values(null,'auth_user_deleted','auth.users',old.id::text,
      jsonb_build_object('status','deleted','source','auth_row_trigger','prior_requested_by',requester));
  return old;
end $function$
;
CREATE OR REPLACE FUNCTION public.begin_billing_account_deletion(p_actor uuid, p_target uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare actor_role text; actor_tabs text[]; target_role text;
  checkout public.billing_checkout_state; op public.billing_account_deletions;
begin
  if p_actor is null or p_target is null or p_actor=p_target then
    raise exception 'Invalid deletion target' using errcode='42501';
  end if;
  select role,allowed_tabs into actor_role,actor_tabs from public.admin_profiles where user_id=p_actor;
  if actor_role is distinct from 'super_admin' and
    (actor_role is distinct from 'admin' or not ('users.delete'=any(coalesce(actor_tabs,'{}')))) then
    raise exception 'Deletion permission required' using errcode='42501';
  end if;
  perform id from auth.users where id=p_target for update;
  if not found then raise exception 'Target user not found' using errcode='P0002'; end if;
  select role into target_role from public.admin_profiles where user_id=p_target;
  if target_role is not null and target_role not in ('user','admin','super_admin') then
    raise exception 'Invalid target permissions' using errcode='42501';
  end if;
  if target_role in ('admin','super_admin') and actor_role<>'super_admin' then
    raise exception 'Only super admin may manage administrators' using errcode='42501';
  end if;
  select * into op from public.billing_account_deletions where user_id=p_target for update;
  if found then
    update public.billing_account_deletions set cancellation_recorded_at=null where user_id=p_target;
    return to_jsonb(op);
  end if;
  select * into checkout from public.billing_checkout_state where user_id=p_target for update;
  if checkout.lease_until>clock_timestamp() then
    raise exception 'Checkout still in progress; retry later' using errcode='CM409';
  end if;
  insert into public.billing_account_deletions(user_id,requested_by,checkout_snapshot,subscription_snapshot)
    values(p_target,p_actor,case when checkout.user_id is not null then to_jsonb(checkout)-'lease_token' else null end,
      coalesce((select jsonb_agg(to_jsonb(s) order by s.payment_id) from public.user_subscriptions s where user_id=p_target),'[]'))
    returning * into op;
  insert into public.audit_logs(admin_id,action,target_table,record_id,new_data)
    values(p_actor,'billing_account_deletion_requested','auth.users',p_target::text,
      '{"checkout_frozen":true,"cancel_immediately":true}');
  return to_jsonb(op);
end $function$
;
CREATE OR REPLACE FUNCTION public.billing_deletion_ready(p_target uuid)
 RETURNS boolean
 LANGUAGE sql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
  select exists (
    select 1 from public.billing_account_deletions d where d.user_id=p_target
      and d.cancellation_recorded_at > clock_timestamp()-interval '60 seconds'
      and d.cancellation_result->'cancellation_confirmed'='true'::jsonb
      and d.cancellation_result->'outstanding_invoice_ids'='[]'::jsonb
      and not exists(select 1 from public.billing_checkout_state c where c.user_id=p_target
        and (c.lease_until>clock_timestamp() or c.customer_id is distinct from d.checkout_snapshot->>'customer_id'
          or c.session_id is distinct from d.checkout_snapshot->>'session_id'))
      and not exists(select 1 from public.user_subscriptions s where s.user_id=p_target and s.payment_id like 'SUB\_%' escape '\'
        and not exists(select 1 from public.deleted_billing_subscriptions a
          where a.user_id=p_target and 'SUB_'||a.subscription_id=s.payment_id))
  );
$function$
;
CREATE OR REPLACE FUNCTION public.billing_subscription_owner(p_subscription_id text)
 RETURNS uuid
 LANGUAGE sql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
  select user_id from public.user_subscriptions where payment_id='SUB_'||p_subscription_id
  union select user_id from public.deleted_billing_subscriptions where subscription_id=p_subscription_id;
$function$
;
CREATE OR REPLACE FUNCTION public.calculate_district_ratings()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO 'public', 'pg_temp'
AS $function$
DECLARE
    max_rating numeric := 10.0;
    min_rating numeric := 1.0;
    

    edu_points numeric := 0;
    med_points numeric := 0;
    trans_points numeric := 0;
    safety_points numeric := 0;
    sports_points numeric := 0;
    culture_points numeric := 0;
    commerce_points numeric := 0;
    util_points numeric := 0;

BEGIN
    IF COALESCE(NEW.population, 0) = 0 THEN
        NEW.education_rating := 0;
        NEW.medicine_rating := 0;
        NEW.transport_rating := 0;
        NEW.safety_rating := 0;
        NEW.sports_rating := 0;
        NEW.culture_leisure_rating := 0;
        NEW.commerce_rating := 0;
        NEW.economics_rating := 0;
        NEW.utilities_quality_rating := 0;
        RETURN NEW;
    END IF;

    -------------------------------------------------------
    -- РОЗРАХУНОК РЕЙТИНГІВ (Множник 1000 на душу населення)
    -------------------------------------------------------
    
    -- 1. ОСВІТА
    edu_points := ((COALESCE(NEW.schools_count, 0) * 2.0 + 
                    COALESCE(NEW.kindergartens_count, 0) * 2.0 + 
                    COALESCE(NEW.universities_count, 0) * 4.0) / NEW.population) * 1000.0;
    NEW.education_rating := ROUND(LEAST(max_rating, GREATEST(min_rating, edu_points * 2.0)), 1);

    -- 2. МЕДИЦИНА
    med_points := ((COALESCE(NEW.hospitals_count, 0) * 5.0 + 
                    COALESCE(NEW.clinics_count, 0) * 2.0 + 
                    COALESCE(NEW.pharmacies_count, 0) * 1.0 +
                    COALESCE(NEW.vet_clinics_count, 0) * 0.5) / NEW.population) * 1000.0;
    NEW.medicine_rating := ROUND(LEAST(max_rating, GREATEST(min_rating, med_points * 2.0)), 1);

    -- 3. ТРАНСПОРТ
    trans_points := ((COALESCE(NEW.bus_stops_count, 0) * 1.0 + 
                      COALESCE(NEW.tram_stops_count, 0) * 2.5 + 
                      COALESCE(NEW.metro_stations_count, 0) * 10.0 +
                      COALESCE(NEW.bike_rental_stations_count, 0) * 1.0) / NEW.population) * 1000.0;
    NEW.transport_rating := ROUND(LEAST(max_rating, GREATEST(min_rating, trans_points * 1.5)), 1);

    -- 4. БЕЗПЕКА
    safety_points := ((COALESCE(NEW.police_stations_count, 0) * 5.0 + 
                       COALESCE(NEW.cctv_count, 0) * 0.5) / NEW.population) * 1000.0;
    NEW.safety_rating := ROUND(LEAST(max_rating, GREATEST(min_rating, (safety_points * 3.0) - COALESCE(NEW.crime_level, 0))), 1);

    -- 5. СПОРТ
    sports_points := ((COALESCE(NEW.gyms_count, 0) * 2.0 + 
                       COALESCE(NEW.outdoor_gyms_count, 0) * 1.0 + 
                       COALESCE(NEW.swimming_pools_count, 0) * 3.0 +
                       COALESCE(NEW.sports_facilities_count, 0) * 2.0) / NEW.population) * 1000.0;
    NEW.sports_rating := ROUND(LEAST(max_rating, GREATEST(min_rating, sports_points * 2.0)), 1);

    -- 6. КУЛЬТУРА ТА ВІДПОЧИНОК
    culture_points := ((COALESCE(NEW.parks_count, 0) * 2.0 + 
                        COALESCE(NEW.playgrounds_count, 0) * 1.0 + 
                        COALESCE(NEW.cafes_restaurants_count, 0) * 0.5 +
                        COALESCE(NEW.cinemas_count, 0) * 3.0 +
                        COALESCE(NEW.theaters_count, 0) * 4.0 +
                        COALESCE(NEW.museums_count, 0) * 3.0 +
                        COALESCE(NEW.libraries_count, 0) * 1.0 +
                        COALESCE(NEW.churches_count, 0) * 1.0) / NEW.population) * 1000.0;
    NEW.culture_leisure_rating := ROUND(LEAST(max_rating, GREATEST(min_rating, culture_points * 1.5)), 1);

    -- 7. КОМЕРЦІЯ ТА ПОСЛУГИ
    commerce_points := ((COALESCE(NEW.grocery_stores_count, 0) * 1.0 + 
                         COALESCE(NEW.shopping_malls_count, 0) * 5.0 + 
                         COALESCE(NEW.parcel_lockers_count, 0) * 0.5 +
                         COALESCE(NEW.beauty_salons_count, 0) * 0.5 +
                         COALESCE(NEW.banks_atms_count, 0) * 0.5) / NEW.population) * 1000.0;
    NEW.commerce_rating := ROUND(LEAST(max_rating, GREATEST(min_rating, commerce_points * 1.0)), 1);

    -- 8. ЕКОНОМІКА
    IF COALESCE(NEW.average_salary, 0) > 0 THEN
        NEW.economics_rating := ROUND(LEAST(max_rating, GREATEST(min_rating, NEW.average_salary / 1400.0)), 1);
    ELSE
        NEW.economics_rating := 0;
    END IF;

    -- 9. КОМУНАЛКА
    util_points := (
        (CASE WHEN NEW.has_water_supply THEN 2 ELSE 0 END) +
        (CASE WHEN NEW.has_heating THEN 2 ELSE 0 END) +
        (CASE WHEN NEW.has_electricity THEN 2 ELSE 0 END) +
        (CASE WHEN NEW.has_gas_supply THEN 2 ELSE 0 END) +
        (CASE WHEN NEW.has_waste_removal THEN 2 ELSE 0 END)
    );
    NEW.utilities_quality_rating := ROUND(LEAST(max_rating, GREATEST(min_rating, util_points)), 1);

    RETURN NEW;
END;
$function$
;
CREATE OR REPLACE FUNCTION public.calculate_stats_safely()
 RETURNS void
 LANGUAGE plpgsql
 SET search_path TO 'public', 'pg_temp'
AS $function$
BEGIN
  -- Очищаємо старі результати
  DELETE FROM temp_calc_results;

  -- Рахуємо все одним махом
  INSERT INTO temp_calc_results (
    district_id,
    schools_count, kindergartens_count, universities_count,
    hospitals_count, clinics_count, pharmacies_count,
    parks_count, playgrounds_count, sports_facilities_count,
    cafes_restaurants_count, libraries_count, cinemas_count,
    theaters_count, museums_count, grocery_stores_count,
    shopping_malls_count, banks_atms_count, post_offices_count,
    bus_stops_count, tram_stops_count, metro_stations_count,
    parking_spots_count, police_stations_count, 
    clothing_stores_count, beauty_salons_count, construction_stores_count
  )
  SELECT 
    b.district_id,
    count(*) FILTER (WHERE p.category = 'school'),
    count(*) FILTER (WHERE p.category = 'kindergarten'),
    count(*) FILTER (WHERE p.category = 'university'),
    count(*) FILTER (WHERE p.category = 'hospital'),
    count(*) FILTER (WHERE p.category = 'clinic'),
    count(*) FILTER (WHERE p.category = 'pharmacy'),
    count(*) FILTER (WHERE p.category = 'park'),
    count(*) FILTER (WHERE p.category = 'playground'),
    count(*) FILTER (WHERE p.category = 'sport'), -- перевір mapping в JS
    count(*) FILTER (WHERE p.category = 'restaurant'),
    count(*) FILTER (WHERE p.category = 'library'),
    count(*) FILTER (WHERE p.category = 'cinema'),
    count(*) FILTER (WHERE p.category = 'theatre'),
    count(*) FILTER (WHERE p.category = 'museum'),
    count(*) FILTER (WHERE p.category = 'grocery'),
    count(*) FILTER (WHERE p.category = 'mall'),
    count(*) FILTER (WHERE p.category = 'bank'),
    count(*) FILTER (WHERE p.category = 'post_office'),
    count(*) FILTER (WHERE p.category = 'bus_stop'),
    count(*) FILTER (WHERE p.category = 'tram_stop'),
    count(*) FILTER (WHERE p.category = 'metro'),
    count(*) FILTER (WHERE p.category = 'parking'),
    count(*) FILTER (WHERE p.category = 'police'),
    count(*) FILTER (WHERE p.category = 'clothes'),
    count(*) FILTER (WHERE p.category = 'beauty'),
    count(*) FILTER (WHERE p.category = 'construction')
  FROM temp_district_boundaries b
  LEFT JOIN temp_city_pois p 
  ON ST_Intersects(b.boundary, p.geom) -- Геометричне перетинання
  GROUP BY b.district_id;
  
END;
$function$
;
CREATE OR REPLACE FUNCTION public.can_upload_district_photo(object_name text)
 RETURNS boolean
 LANGUAGE sql
 STABLE
 SET search_path TO ''
AS $function$
  select coalesce(
    object_name ~ '^[0-9a-fA-F-]{36}-[0-9]+[.]webp$'
    and exists (
      select 1 from public.admin_profiles p
      join public.districts d on d.id::text = lower(left(object_name, 36))
      where p.user_id = (select auth.uid())
        and (
          p.role = 'super_admin'
          or (p.role = 'admin'
              and ('manual.edit' = any(p.allowed_tabs) or 'parser.run_offline' = any(p.allowed_tabs))
              and d.city_id::text = any(p.assigned_cities::text[]))
        )
    ), false
  );
$function$
;
CREATE OR REPLACE FUNCTION public.capture_city_population()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare city uuid;
begin
  if pg_trigger_depth()>1 then return new; end if;
  if new.residential_area_sqm<0 or new.residential_area_sqm::text in ('NaN','Infinity','-Infinity') then
    raise exception 'Invalid residential area';
  end if;
  select city_id into city from public.districts where id=new.district_id;
  if city is null then return new; end if;
  perform pg_advisory_xact_lock(hashtextextended('city-population:'||city::text,0));
  if new.city_population is not null and (tg_op='INSERT' or new.city_population is distinct from old.city_population) then
    if new.city_population<0 or new.city_population<>trunc(new.city_population) then raise exception 'Invalid city population'; end if;
    insert into public.city_population_totals(city_id,population) values(city,new.city_population)
      on conflict(city_id) do update set population=excluded.population,updated_at=now();
  end if;
  return new;
end $function$
;
CREATE OR REPLACE FUNCTION public.check_license_date(lookup_code text)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare
  license_record record;
  new_expiry timestamp with time zone;
begin
  -- 1. Шукаємо ліцензію за кодом
  select * from public.licenses where code = lookup_code into license_record;

  -- 2. Якщо код не знайдено — повертаємо NULL
  if license_record is null then
    return null;
  end if;

  -- 3. Логіка Активації
  if license_record.activated_at is null then
    -- СЦЕНАРІЙ: ПЕРША АКТИВАЦІЯ
    -- Встановлюємо "зараз" як час активації і додаємо 7 днів
    new_expiry := now() + interval '7 days';
    
    update public.licenses
    set activated_at = now(),
        expires_at = new_expiry
    where id = license_record.id;
    
    -- Повертаємо нову дату закінчення
    return cast(new_expiry as text);
  
  else
    -- СЦЕНАРІЙ: КОД ВЖЕ БУВ АКТИВОВАНИЙ РАНІШЕ
    -- Перевіряємо, чи не сплив термін
    if license_record.expires_at > now() then
       -- Все ок, повертаємо дату закінчення
       return cast(license_record.expires_at as text);
    else
       -- Термін вийшов
       return null;
    end if;
  end if;
end;
$function$
;
CREATE OR REPLACE FUNCTION public.claim_activity_event(event_kind text, event_signature text)
 RETURNS boolean
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare actor uuid:=auth.uid(); quota public.activity_event_limits%rowtype;
  observed timestamptz; utc_day date; minute_cap integer; day_cap integer;
begin
  if actor is null then raise exception 'Authentication required' using errcode='42501'; end if;
  if event_kind is null or event_kind not in ('visit','comparison') or event_signature is null or length(event_signature)>200 then
    raise exception 'Invalid activity event' using errcode='22023';
  end if;
  minute_cap:=case event_kind when 'visit' then 60 else 12 end;
  day_cap:=case event_kind when 'visit' then 1000 else 200 end;
  insert into public.activity_event_limits(user_id,event_kind,minute_started_at,activity_day)
    values(actor,event_kind,clock_timestamp(),(clock_timestamp() at time zone 'UTC')::date)
    on conflict on constraint activity_event_limits_pkey do nothing;
  select q.* into quota from public.activity_event_limits q
    where q.user_id=actor and q.event_kind=claim_activity_event.event_kind for update;
  observed:=clock_timestamp();utc_day:=(observed at time zone 'UTC')::date;
  if quota.last_signature=event_signature and quota.last_accepted_at>observed-interval '30 seconds' then return false; end if;
  if quota.minute_started_at<=observed-interval '1 minute' then
    quota.minute_started_at:=observed;quota.minute_count:=0;
  end if;
  if quota.activity_day<>utc_day then quota.activity_day:=utc_day;quota.day_count:=0; end if;
  if quota.minute_count>=minute_cap or quota.day_count>=day_cap then return false; end if;
  update public.activity_event_limits q set minute_started_at=quota.minute_started_at,
    minute_count=quota.minute_count+1,activity_day=quota.activity_day,day_count=quota.day_count+1,
    last_signature=event_signature,last_accepted_at=observed
    where q.user_id=actor and q.event_kind=claim_activity_event.event_kind;
  return true;
end $function$
;
CREATE OR REPLACE FUNCTION public.claim_ai_request(p_user_id uuid, p_hourly_limit integer, p_daily_limit integer)
 RETURNS boolean
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare
  hour_start timestamptz := date_trunc('hour', now() at time zone 'UTC') at time zone 'UTC';
  day_start timestamptz := date_trunc('day', now() at time zone 'UTC') at time zone 'UTC';
begin
  if p_user_id is null or p_hourly_limit is null or p_daily_limit is null
    or p_hourly_limit < 1 or p_daily_limit < p_hourly_limit or p_daily_limit > 10000
  then raise exception 'Invalid quota parameters'; end if;
  perform pg_advisory_xact_lock(hashtextextended('city-map:ai:' || p_user_id::text, 0));
  delete from public.ai_request_usage where user_id = p_user_id and window_start < day_start - interval '2 days';
  if exists (select 1 from public.ai_request_usage where user_id = p_user_id and
    ((window_seconds=3600 and window_start=hour_start and request_count >= p_hourly_limit)
     or (window_seconds=86400 and window_start=day_start and request_count >= p_daily_limit)))
  then return false; end if;
  insert into public.ai_request_usage(user_id,window_start,window_seconds,request_count)
  values (p_user_id,hour_start,3600,1),(p_user_id,day_start,86400,1)
  on conflict(user_id,window_seconds,window_start) do update
    set request_count = public.ai_request_usage.request_count + 1;
  return true;
end;
$function$
;
CREATE OR REPLACE FUNCTION public.claim_billing_checkout(p_user_id uuid, p_plan text, p_price text, p_promotion text DEFAULT NULL::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
  perform id from auth.users where id=p_user_id for share;
  if not found then raise exception 'User not found' using errcode='42501'; end if;
  if exists(select 1 from public.billing_account_deletions where user_id=p_user_id) then
    raise exception 'Account deletion in progress' using errcode='CM409';
  end if;
  return public.claim_billing_checkout_unfrozen(p_user_id,p_plan,p_price,p_promotion);
end $function$
;
CREATE OR REPLACE FUNCTION public.claim_billing_checkout_unfrozen(p_user_id uuid, p_plan text, p_price text, p_promotion text DEFAULT NULL::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare r public.billing_checkout_state%rowtype; token uuid:=gen_random_uuid();
begin
 if p_plan not in ('weekly','premium','realtor') or p_price !~ '^price_[A-Za-z0-9]+$' then raise exception 'Invalid plan'; end if;
 if p_promotion is not null and p_promotion !~ '^promo_[A-Za-z0-9]+$' then raise exception 'Invalid promotion'; end if;
 insert into public.billing_checkout_state(user_id,plan_key,price_id,promotion_id) values(p_user_id,p_plan,p_price,p_promotion) on conflict(user_id) do nothing;
 select * into r from public.billing_checkout_state where user_id=p_user_id for update;
 if r.lease_until > clock_timestamp() then return jsonb_build_object('busy',true); end if;
 update public.billing_checkout_state set lease_token=token,lease_until=clock_timestamp()+interval '90 seconds' where user_id=p_user_id returning * into r;
 return to_jsonb(r);
end $function$
;
CREATE OR REPLACE FUNCTION public.claim_contact_request(p_email text, p_user uuid)
 RETURNS boolean
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare email_key text;
begin
  if p_email is null or char_length(btrim(p_email)) not between 3 and 254 then return false; end if;
  email_key=encode(sha256(convert_to(lower(btrim(p_email)),'UTF8')),'hex');
  perform pg_advisory_xact_lock(hashtextextended('city-map:contact-quota',0));
  delete from public.contact_request_limits where created_at<now()-interval '1 day';
  if (select count(*) from public.contact_request_limits where created_at>now()-interval '1 hour')>=200
    or (select count(*) from public.contact_request_limits where email_hash=email_key and created_at>now()-interval '1 hour')>=3
    or (p_user is not null and (select count(*) from public.contact_request_limits where user_id=p_user and created_at>now()-interval '1 hour')>=10)
  then return false; end if;
  insert into public.contact_request_limits(email_hash,user_id) values(email_key,p_user);
  return true;
end $function$
;
CREATE OR REPLACE FUNCTION public.claim_parser_job(p_config jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare job public.parser_jobs;
begin
  perform pg_advisory_xact_lock(hashtextextended('city-map:parser',0));
  update public.parser_jobs set status='failed',error_message='Worker lease expired',completed_at=now()
    where status in ('pending','running') and coalesce(lease_until,started_at+interval '5 minutes',created_at+interval '5 minutes')<=now();
  if exists(select 1 from public.parser_jobs where status in ('pending','running')) then return null; end if;
  insert into public.parser_jobs(city_name,status,config,started_at,lease_token,lease_until)
    values(coalesce(p_config->>'cityName','Unknown'),'running',p_config,now(),gen_random_uuid(),now()+interval '5 minutes') returning * into job;
  return jsonb_build_object('id',job.id,'lease_token',job.lease_token);
end $function$
;
CREATE OR REPLACE FUNCTION public.claim_stripe_webhook(p_event_id text, p_subscription_id text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare v_token uuid := gen_random_uuid(); v_claim uuid;
begin
  if p_event_id is null or p_event_id !~ '^evt_[A-Za-z0-9]+$'
    or p_subscription_id is null or p_subscription_id !~ '^sub_[A-Za-z0-9]+$' then
    raise exception 'Invalid Stripe identifiers';
  end if;
  if exists (select 1 from public.stripe_webhook_receipts where event_id = p_event_id) then
    return jsonb_build_object('state', 'duplicate');
  end if;
  insert into public.stripe_subscription_locks as l (subscription_id, lease_token, lease_until)
    values (p_subscription_id, v_token, clock_timestamp() + interval '90 seconds')
    on conflict (subscription_id) do update set lease_token = excluded.lease_token, lease_until = excluded.lease_until
    where l.lease_until is null or l.lease_until <= clock_timestamp()
    returning lease_token into v_claim;
  if v_claim is null then return jsonb_build_object('state', 'busy'); end if;
  return jsonb_build_object('state', 'claimed', 'token', v_claim);
end;
$function$
;
CREATE OR REPLACE FUNCTION public.complete_promo_operation(p_actor uuid, p_key text, p_result jsonb)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare op public.admin_promo_operations;
begin
  select * into op from public.admin_promo_operations where operation_key=p_key for update;
  if not found or op.actor_id is distinct from p_actor then
    raise exception 'Unknown operation' using errcode='42501';
  end if;
  if p_result is null or jsonb_typeof(p_result)<>'object' or p_result->>'success' is distinct from 'true' then
    raise exception 'Invalid result' using errcode='22023';
  end if;
  if op.result is not null then
    if op.result<>p_result then raise exception 'Result conflict' using errcode='CM409'; end if;
    return;
  end if;
  -- Recording the already executed result remains possible after permission
  -- revocation. This RPC cannot authorize or execute a Stripe operation.
  update public.admin_promo_operations set result=p_result,completed_at=now() where operation_key=p_key;
  insert into public.audit_logs(admin_id,action,target_table,record_id,new_data)
    values(p_actor,case when op.action='create_promo' then 'CREATE_PROMO_CODE' else 'DISABLE_PROMO_CODE' end,
      'stripe',p_key,p_result);
end $function$
;
CREATE OR REPLACE FUNCTION public.delete_feedback_message(p_actor uuid, p_message uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare attachment text; job jsonb;
begin
  if not exists(select 1 from public.admin_profiles where user_id=p_actor and
    (role='super_admin' or (role='admin' and 'feedback.delete'=any(coalesce(allowed_tabs,'{}'))))) then
    raise exception 'Forbidden: Feedback deletion permission required' using errcode='42501';
  end if;
  perform pg_advisory_xact_lock(hashtextextended('feedback-delete:'||p_message::text,0));
  select screenshot_url into attachment from public.contacts_messages where id=p_message for update;
  if found then
    if nullif(attachment,'') is not null then
      insert into public.feedback_deletion_jobs(message_id,screenshot_url) values(p_message,attachment);
    end if;
    delete from public.contacts_messages where id=p_message;
    insert into public.audit_logs(admin_id,action,target_table,record_id,new_data)
      values(p_actor,'delete_feedback','contacts_messages',p_message::text,
        jsonb_build_object('attachment_cleanup_pending',nullif(attachment,'') is not null));
  end if;
  select to_jsonb(j) into job from public.feedback_deletion_jobs j where message_id=p_message;
  return job;
end $function$
;
CREATE OR REPLACE FUNCTION public.finish_feedback_deletion(p_actor uuid, p_message uuid)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
  if not exists(select 1 from public.admin_profiles where user_id=p_actor and
    (role='super_admin' or (role='admin' and 'feedback.delete'=any(coalesce(allowed_tabs,'{}'))))) then
    raise exception 'Forbidden: Feedback deletion permission required' using errcode='42501';
  end if;
  delete from public.feedback_deletion_jobs where message_id=p_message;
  if found then
    insert into public.audit_logs(admin_id,action,target_table,record_id,new_data)
      values(p_actor,'delete_feedback_attachment','contacts_messages',p_message::text,'{"cleanup_completed":true}');
  end if;
end $function$
;
CREATE OR REPLACE FUNCTION public.finish_stripe_webhook(p_event_id text, p_subscription_id text, p_event_type text, p_token uuid, p_record jsonb)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare owner_id uuid; live_user uuid; lease public.stripe_subscription_locks;
begin
  if p_record is not null then
    owner_id:=(p_record->>'user_id')::uuid;
    -- Serialize with account deletion before taking the webhook lease row lock.
    select id into live_user from auth.users where id=owner_id for share;
  end if;
  if p_record is null or live_user is not null then
    perform public.finish_stripe_webhook_live_user(p_event_id,p_subscription_id,p_event_type,p_token,p_record);
    return;
  end if;
  select * into lease from public.stripe_subscription_locks where subscription_id=p_subscription_id for update;
  if not found or p_token is null or lease.lease_token is distinct from p_token
    or lease.lease_until is null or lease.lease_until<=clock_timestamp() then raise exception 'Stripe lease lost'; end if;
  if p_record->>'payment_id' is distinct from 'SUB_'||p_subscription_id
    or p_record->>'status' not in ('canceled','incomplete_expired') or p_record->>'status' is null then
    raise exception 'Deleted account billing requires reconciliation';
  end if;
  update public.deleted_billing_subscriptions set latest_record=p_record,updated_at=now()
    where subscription_id=p_subscription_id and user_id=owner_id;
  if not found then raise exception 'Archived subscription owner mismatch'; end if;
  insert into public.stripe_webhook_receipts(event_id,subscription_id,event_type)
    values(p_event_id,p_subscription_id,p_event_type) on conflict(event_id) do nothing;
  update public.stripe_subscription_locks set lease_token=null,lease_until=null where subscription_id=p_subscription_id;
end $function$
;
CREATE OR REPLACE FUNCTION public.finish_stripe_webhook_live_user(p_event_id text, p_subscription_id text, p_event_type text, p_token uuid, p_record jsonb)
 RETURNS void
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare v_lock public.stripe_subscription_locks%rowtype; v_owner uuid;
begin
  select * into v_lock from public.stripe_subscription_locks where subscription_id = p_subscription_id for update;
  if not found or v_lock.lease_token is distinct from p_token or p_token is null
      or v_lock.lease_until <= clock_timestamp() then raise exception 'Stripe lease lost'; end if;
  if not exists (select 1 from public.stripe_webhook_receipts where event_id = p_event_id) then
    if p_record is not null then
      if p_record->>'payment_id' is distinct from 'SUB_' || p_subscription_id
        or p_record->>'user_id' is null
        or p_record->>'plan_name' is null
        or p_record->>'plan_name' not in ('weekly', 'premium', 'realtor')
        or p_record->>'status' is null
        or p_record->>'starts_at' is null or p_record->>'ends_at' is null
        or (p_record->>'ends_at')::timestamptz <= (p_record->>'starts_at')::timestamptz then
        raise exception 'Invalid subscription record';
      end if;
      select user_id into v_owner from public.user_subscriptions where payment_id = 'SUB_' || p_subscription_id for update;
      if found and v_owner is distinct from (p_record->>'user_id')::uuid then raise exception 'Subscription owner mismatch'; end if;
      insert into public.user_subscriptions as s (user_id, payment_id, plan_name, status, starts_at, ends_at, cancel_at, cancelled_at)
        values ((p_record->>'user_id')::uuid, p_record->>'payment_id', p_record->>'plan_name', p_record->>'status',
          (p_record->>'starts_at')::timestamptz, (p_record->>'ends_at')::timestamptz,
          (p_record->>'cancel_at')::timestamptz, (p_record->>'cancelled_at')::timestamptz)
        on conflict (payment_id) do update set plan_name = excluded.plan_name, status = excluded.status,
          starts_at = excluded.starts_at, ends_at = excluded.ends_at,
          cancel_at = excluded.cancel_at, cancelled_at = excluded.cancelled_at
        where s.user_id = excluded.user_id;
      if not found then raise exception 'Subscription owner mismatch'; end if;
    end if;
    insert into public.stripe_webhook_receipts (event_id, subscription_id, event_type) values (p_event_id, p_subscription_id, p_event_type);
  end if;
  update public.stripe_subscription_locks set lease_token = null, lease_until = null where subscription_id = p_subscription_id;
end;
$function$
;
CREATE OR REPLACE FUNCTION public.fn_remove_city_from_admins()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
BEGIN
    -- Оновлюємо всі профілі, видаляючи ID видаленого міста з масиву
    UPDATE public.admin_profiles
    SET assigned_cities = array_remove(assigned_cities, OLD.id)
    WHERE OLD.id = ANY(assigned_cities);
    
    RETURN OLD;
END;
$function$
;
CREATE OR REPLACE FUNCTION public.force_logout_user(target_user_id text)
 RETURNS void
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
begin
  raise exception 'Use audited session termination' using errcode='0A000';
end $function$
;
CREATE OR REPLACE FUNCTION public.get_district_comments_with_users(p_district_id uuid)
 RETURNS TABLE(id uuid, district_id uuid, user_id uuid, content text, rating integer, is_hidden boolean, created_at timestamp with time zone, full_name text, avatar_url text)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  select c.id,c.district_id,c.user_id,c.content,c.rating,c.is_hidden,c.created_at,
    u.raw_user_meta_data->>'full_name',u.raw_user_meta_data->>'avatar_url'
  from public.district_comments c
  join auth.users u on u.id=c.user_id
  join public.districts d on d.id=c.district_id
  join public.cities city on city.id=d.city_id
  where c.district_id=p_district_id and c.is_hidden is false
    and d.is_available is true and city.is_available is true
  order by c.created_at desc,c.id;
$function$
;
CREATE OR REPLACE FUNCTION public.get_popular_district_ids(city_name text, country_name text)
 RETURNS TABLE(id uuid)
 LANGUAGE sql
 STABLE
 SET search_path TO ''
AS $function$
  select d.id from public.districts d
  join public.cities c on c.id=d.city_id
  join public.countries co on co.id=c.country_id
  left join public.user_district_visits v on v.district_id=d.id
  where c.name=city_name and co.name=country_name
    and c.is_available is true and d.is_available is true
  group by d.id,d.name
  order by coalesce(sum(v.visit_count),0) desc,d.name asc,d.id asc
  limit 100;
$function$
;
CREATE OR REPLACE FUNCTION public.get_popular_districts_stats()
 RETURNS TABLE(name text, city text, country text, count bigint)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  select d.name,c.name,co.name,count(v.id)
  from public.districts d
  join public.cities c on c.id=d.city_id
  join public.countries co on co.id=c.country_id
  join public.user_tracked_districts v on v.district_id=d.id
  where d.is_available is true and c.is_available is true
  group by d.id,d.name,c.id,c.name,co.id,co.name
  order by count(v.id) desc,d.name,c.name,co.name,d.id
  limit 10;
$function$
;
CREATE OR REPLACE FUNCTION public.get_top_city_districts(city_name text)
 RETURNS TABLE(id uuid, name text, city text, country text, count bigint)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
begin
  return query
  select 
    d.id,
    d.name,
    d.city,
    d.cities->'countries'->>'name' as country, -- Припускаємо, що структура така, або просто d.country якщо поле плоске
    sum(udv.visit_count)::bigint as count
  from districts d
  join user_district_visits udv on d.id = udv.district_id
  left join cities c on d.city_id = c.id -- Якщо у вас є зв'язок через ID
  where 
    lower(trim(d.city)) = lower(trim(city_name)) 
    -- АБО якщо використовується city_id, передавайте id
  group by d.id, d.name, d.city, d.cities->'countries'->>'name'
  order by count desc
  limit 5;
end;
$function$
;
CREATE OR REPLACE FUNCTION public.get_total_users()
 RETURNS integer
 LANGUAGE sql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
  select count(*)::integer from auth.users;
$function$
;
CREATE OR REPLACE FUNCTION public.get_weekly_activity_stats(uid uuid)
 RETURNS TABLE(date text, searches integer, comparisons integer)
 LANGUAGE plpgsql
 STABLE
 SET search_path TO ''
AS $function$
begin
  if auth.uid() is null or uid is distinct from auth.uid() then
    raise exception 'Cannot read another user''s activity' using errcode = '42501';
  end if;
  return query
  select to_char(d.day, 'YYYY-MM-DD'),
         coalesce(l.searches_count, 0)::integer,
         coalesce(l.comparisons_count, 0)::integer
  from generate_series(current_date - interval '6 days', current_date, '1 day') as d(day)
  left join public.user_activity_logs l
    on l.activity_date = d.day::date and l.user_id = uid
  order by d.day;
end;
$function$
;
CREATE OR REPLACE FUNCTION public.guard_billing_account_deletion()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
  if (exists(select 1 from public.billing_checkout_state where user_id=old.id)
    or exists(select 1 from public.user_subscriptions where user_id=old.id and payment_id like 'SUB\_%' escape '\'))
    and not public.billing_deletion_ready(old.id) then
    raise exception 'Billing reconciliation required before account deletion' using errcode='23503';
  end if;
  return old;
end $function$
;
CREATE OR REPLACE FUNCTION public.handle_new_user()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  -- Вставка статистики (безпечно)
  INSERT INTO public.user_stats (user_id)
  VALUES (new.id)
  ON CONFLICT (user_id) DO NOTHING;

  -- Вставка профілю (якщо у вас є така таблиця, якщо ні - це не завадить)
  BEGIN
    INSERT INTO public.profiles (id, full_name, avatar_url)
    VALUES (new.id, new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'avatar_url')
    ON CONFLICT (id) DO NOTHING;
  EXCEPTION WHEN OTHERS THEN
    NULL; -- Ігноруємо, якщо таблиці profiles немає
  END;

  RETURN new;
END;
$function$
;
CREATE OR REPLACE FUNCTION public.increment_user_time(seconds_add integer)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare actor uuid:=auth.uid(); previous_time timestamptz; observed_time timestamptz; credit integer;
begin
  if actor is null then raise exception 'Authentication required' using errcode='42501'; end if;
  if seconds_add is null or seconds_add<1 or seconds_add>600 then
    raise exception 'Time increment must be between 1 and 600 seconds' using errcode='22023';
  end if;
  -- The first observation can report one bounded interval, never unbounded history.
  insert into public.user_time_receipts(user_id,last_recorded_at)
    values(actor,clock_timestamp()-interval '600 seconds') on conflict(user_id) do nothing;
  select last_recorded_at into previous_time from public.user_time_receipts where user_id=actor for update;
  observed_time:=clock_timestamp();
  credit:=least(seconds_add,greatest(0,least(600,floor(extract(epoch from observed_time-previous_time)))))::integer;
  if credit=0 then return; end if;
  insert into public.user_stats as s(user_id,total_time_seconds,last_active)
    values(actor,credit,observed_time)
    on conflict(user_id) do update set
      total_time_seconds=least(2147483647,greatest(0,coalesce(s.total_time_seconds,0))::bigint+credit)::integer,
      last_active=observed_time;
  update public.user_time_receipts set last_recorded_at=observed_time where user_id=actor;
end $function$
;
CREATE OR REPLACE FUNCTION public.is_super_admin()
 RETURNS boolean
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
begin
  return exists (
    select 1 from public.admin_profiles
    where user_id = auth.uid() 
    and role = 'super_admin'
  );
end;
$function$
;
CREATE OR REPLACE FUNCTION public.limit_district_comment_writes()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
  if auth.uid() is null or new.user_id is distinct from auth.uid() then
    raise exception 'Comment owner required' using errcode='42501';
  end if;
  perform pg_advisory_xact_lock(hashtextextended('comment:' || new.user_id::text,0));
  if (select count(*) from public.district_comments where user_id=new.user_id and created_at>now()-interval '1 hour') >= 20 then
    raise exception 'Comment rate limit exceeded' using errcode='P0001';
  end if;
  return new;
end $function$
;
CREATE OR REPLACE FUNCTION public.manage_manual_gift(p_request_id uuid, p_actor uuid, p_target uuid, p_action text, p_plan text, p_days integer)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  previous public.manual_gift_operations%rowtype;
  result jsonb;
begin
  if p_request_id is null or p_actor is null or p_target is null then
    raise exception 'Missing gift request identity' using errcode = '22023';
  end if;
  -- Hold this lock until the underlying mutation, audit and receipt commit.
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('gift-request:' || p_request_id::text, 0));
  if not exists (select 1 from public.admin_profiles where user_id = p_actor
    and (role = 'super_admin' or (role = 'admin' and 'users.gift_sub' = any(allowed_tabs)))) then
    raise exception 'Gift permission denied' using errcode = '42501';
  end if;
  select * into previous from public.manual_gift_operations where request_id = p_request_id;
  if found then
    if previous.actor_id is distinct from p_actor or previous.target_id is distinct from p_target
      or previous.action is distinct from p_action or previous.plan is distinct from p_plan
      or previous.days is distinct from p_days then
      raise exception 'Gift request identity conflict' using errcode = 'CM409';
    end if;
    return previous.result;
  end if;
  result := public.manage_manual_gift(p_actor, p_target, p_action, p_plan, p_days);
  insert into public.manual_gift_operations(request_id,actor_id,target_id,action,plan,days,result)
    values (p_request_id,p_actor,p_target,p_action,p_plan,p_days,result);
  return result;
end;
$function$
;
CREATE OR REPLACE FUNCTION public.manage_manual_gift(p_actor uuid, p_target uuid, p_action text, p_plan text DEFAULT NULL::text, p_days integer DEFAULT NULL::integer)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  actor public.admin_profiles%rowtype;
  target_role text;
  old_rows jsonb;
  changed integer;
  applied_at timestamptz;
begin
  if p_actor is null or p_target is null or p_action is null
    or p_action not in ('grant_subscription', 'revoke_gift') then
    raise exception 'Invalid gift request' using errcode = '22023';
  end if;
  if p_action = 'grant_subscription' and (p_plan is null or p_plan not in ('premium', 'realtor')
    or p_days is null or p_days < 1 or p_days > 365) then
    raise exception 'Invalid gift plan or duration' using errcode = '22023';
  end if;
  -- Serialize gift grant/revoke for a recipient, including an absent gift row.
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('manual-gift:' || p_target::text, 0));
  perform 1 from auth.users where id = p_target for key share;
  if not found then raise exception 'Unknown gift recipient' using errcode = '22023'; end if;
  -- Recheck persisted permissions inside the same transaction as the mutation.
  perform 1 from public.admin_profiles where user_id in (p_actor, p_target) order by user_id for share;
  select * into actor from public.admin_profiles where user_id = p_actor;
  if not found or actor.role not in ('admin', 'super_admin')
    or (actor.role <> 'super_admin' and not coalesce('users.gift_sub' = any(actor.allowed_tabs), false)) then
    raise exception 'Gift permission denied' using errcode = '42501';
  end if;
  select role into target_role from public.admin_profiles where user_id = p_target;
  if target_role is not null and (target_role not in ('user', 'admin', 'super_admin')
    or (target_role <> 'user' and actor.role <> 'super_admin')) then
    raise exception 'Gift recipient permission denied' using errcode = '42501';
  end if;
  select coalesce(jsonb_agg(to_jsonb(s)), '[]'::jsonb) into old_rows
    from public.user_subscriptions s where user_id = p_target and left(payment_id, 5) = 'GIFT_';
  applied_at := clock_timestamp();
  if p_action = 'grant_subscription' then
    insert into public.user_subscriptions(user_id, payment_id, plan_name, status, starts_at, ends_at, amount, cancelled_at, cancel_at)
      values (p_target, 'GIFT_MANUAL_' || p_target::text, p_plan, 'active', applied_at,
        applied_at + p_days * interval '24 hours', 0, null, null)
      on conflict (payment_id) do update set user_id = excluded.user_id, plan_name = excluded.plan_name,
        status = excluded.status, starts_at = case
          when public.user_subscriptions.plan_name = excluded.plan_name
            and public.user_subscriptions.status in ('active', 'trialing')
            and public.user_subscriptions.ends_at > applied_at
          then public.user_subscriptions.starts_at
          else excluded.starts_at
        end,
        ends_at = case
          when public.user_subscriptions.plan_name = excluded.plan_name
            and public.user_subscriptions.status in ('active', 'trialing')
            and public.user_subscriptions.ends_at > applied_at
          then public.user_subscriptions.ends_at + p_days * interval '24 hours'
          else excluded.ends_at
        end,
        amount = excluded.amount, cancelled_at = null, cancel_at = null;
  else
    update public.user_subscriptions set status = 'canceled', cancelled_at = applied_at
      where user_id = p_target and status in ('active', 'trialing') and left(payment_id, 5) = 'GIFT_';
  end if;
  get diagnostics changed = row_count;
  insert into public.audit_logs(admin_id, action, target_table, record_id, old_data, new_data)
    values (p_actor, case when p_action = 'grant_subscription' then 'GRANT_SUBSCRIPTION' else 'REVOKE_GIFT' end,
      'user_subscriptions', p_target::text, old_rows,
      jsonb_build_object('source', 'gift', 'plan', p_plan, 'days', p_days, 'changed', changed));
  return jsonb_build_object('success', true, 'source', 'gift');
end;
$function$
;
CREATE OR REPLACE FUNCTION public.pending_promo_operations(p_actor uuid)
 RETURNS SETOF admin_promo_operations
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
  if not exists(select 1 from public.admin_profiles where user_id=p_actor and
    (role='super_admin' or (role='admin' and 'users.promo_codes'=any(coalesce(allowed_tabs,'{}'))))) then
    raise exception 'Forbidden' using errcode='42501';
  end if;
  -- Only return this administrator's requests. Rotate unresolved entries so
  -- one permanently ambiguous operation does not starve the remainder.
  return query with candidates as (
    select operation_key from public.admin_promo_operations
    where actor_id=p_actor and result is null
    order by last_checked_at nulls first,created_at,operation_key
    limit 3 for update skip locked
  ) update public.admin_promo_operations op set last_checked_at=clock_timestamp()
    from candidates c where op.operation_key=c.operation_key returning op.*;
end $function$
;
CREATE OR REPLACE FUNCTION public.prepare_admin_user_deletion(p_actor uuid, p_target uuid)
 RETURNS boolean
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare actor_role text; actor_tabs text[]; target_role text;
begin
  if p_actor is null or p_target is null or p_actor=p_target then
    raise exception 'Invalid deletion target' using errcode='42501';
  end if;
  select role,allowed_tabs into actor_role,actor_tabs from public.admin_profiles where user_id=p_actor;
  if actor_role is distinct from 'super_admin' and
    (actor_role is distinct from 'admin' or not ('users.delete'=any(coalesce(actor_tabs,'{}')))) then
    raise exception 'Deletion permission required' using errcode='42501';
  end if;
  -- Same row-lock order as Auth deletion: user first, then receipt.
  perform id from auth.users where id=p_target for update;
  if not found then
    if exists(select 1 from public.admin_user_deletions where target_user_id=p_target and completed_at is not null) then
      return true;
    end if;
    raise exception 'Target user not found' using errcode='P0002';
  end if;
  select role into target_role from public.admin_profiles where user_id=p_target;
  if target_role is not null and target_role not in ('user','admin','super_admin') then
    raise exception 'Invalid target permissions' using errcode='42501';
  end if;
  if target_role in ('admin','super_admin') and actor_role<>'super_admin' then
    raise exception 'Only super admin may manage administrators' using errcode='42501';
  end if;
  if (exists(select 1 from public.billing_checkout_state where user_id=p_target)
    or exists(select 1 from public.user_subscriptions where user_id=p_target and payment_id like 'SUB\_%' escape '\')) and not public.billing_deletion_ready(p_target) then
    raise exception 'Billing reconciliation required before account deletion' using errcode='23503';
  end if;
  insert into public.admin_user_deletions(target_user_id,requested_by) values(p_target,p_actor)
    on conflict(target_user_id) do update set requested_by=excluded.requested_by,requested_at=now(),completed_at=null;
  insert into public.audit_logs(admin_id,action,target_table,record_id,new_data)
    values(p_actor,'delete_user_requested','auth.users',p_target::text,'{"status":"requested"}');
  return false;
end $function$
;
CREATE OR REPLACE FUNCTION public.prepare_promo_operation(p_actor uuid, p_key text, p_action text, p_payload jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare op public.admin_promo_operations;
begin
  if not exists(select 1 from public.admin_profiles where user_id=p_actor and
    (role='super_admin' or (role='admin' and 'users.promo_codes'=any(coalesce(allowed_tabs,'{}'))))) then
    raise exception 'Forbidden' using errcode='42501';
  end if;
  if p_key is null or length(p_key)>150 or p_action is null or p_action not in ('create_promo','delete_promo')
    or p_payload is null or jsonb_typeof(p_payload)<>'object' then
    raise exception 'Invalid operation' using errcode='22023';
  end if;
  perform pg_advisory_xact_lock(hashtextextended('promo-operation:'||p_key,0));
  select * into op from public.admin_promo_operations where operation_key=p_key for update;
  if found then
    if op.actor_id<>p_actor or op.action<>p_action or op.payload<>p_payload then
      raise exception 'Operation identity conflict' using errcode='CM409';
    end if;
    if op.result is not null then return op.result; end if;
    -- Stripe may forget idempotency keys after 24h. Leave a margin and require
    -- reconciliation instead of risking a second coupon/promotion creation.
    if op.action='create_promo' and op.created_at<now()-interval '23 hours' then
      raise exception 'Operation needs reconciliation' using errcode='CM409';
    end if;
    return null;
  end if;
  insert into public.admin_promo_operations(operation_key,actor_id,action,payload) values(p_key,p_actor,p_action,p_payload);
  insert into public.audit_logs(admin_id,action,target_table,record_id,new_data)
    values(p_actor,'stripe_promo_requested','stripe',p_key,jsonb_build_object('action',p_action,'status','requested'));
  return null;
end $function$
;
CREATE OR REPLACE FUNCTION public.reconcile_city_population(p_city uuid)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare total bigint;
begin
  if p_city is null then return; end if;
  perform pg_advisory_xact_lock(hashtextextended('city-population:'||p_city::text,0));
  select population into total from public.city_population_totals where city_id=p_city;
  if not found then return; end if;
  -- Largest remainders keep the sum exact, with a stable district-id tie break.
  -- With no residential area we cannot allocate a city population: use zero,
  -- rather than retain stale district estimates from a previous denominator.
  with areas as (
    select f.district_id,greatest(coalesce(f.residential_area_sqm,0),0)::numeric area
    from public.district_filter_data f join public.districts d on d.id=f.district_id
    where d.city_id=p_city
  ), shares as (
    select district_id,coalesce(total*area/nullif(sum(area) over(),0),0) quota from areas
  ), ranked as (
    select district_id,floor(quota) base,
      row_number() over(order by quota-floor(quota) desc,district_id) priority,
      sum(floor(quota)) over() allocated, sum(quota) over() total_quota
    from shares
  ), allocation as (
    select district_id,base+case when total_quota>0 and priority<=total-allocated then 1 else 0 end population
    from ranked
  )
  update public.district_filter_data f set population=a.population,city_population=total
    from allocation a where f.district_id=a.district_id
      and (f.population is distinct from a.population or f.city_population is distinct from total);
end $function$
;
CREATE OR REPLACE FUNCTION public.record_billing_account_cancellation(p_actor uuid, p_target uuid, p_result jsonb)
 RETURNS boolean
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare op public.billing_account_deletions; sub_id text;
begin
  -- Repeat current permission/hierarchy checks and lock the Auth row first.
  perform public.begin_billing_account_deletion(p_actor,p_target);
  select * into op from public.billing_account_deletions where user_id=p_target for update;
  if p_result->>'user_id' is distinct from p_target::text
    or p_result->'cancellation_confirmed' is distinct from 'true'::jsonb
    or jsonb_typeof(p_result->'subscription_ids') is distinct from 'array'
    or jsonb_typeof(p_result->'customer_ids') is distinct from 'array'
    or jsonb_typeof(p_result->'session_ids') is distinct from 'array'
    or jsonb_typeof(p_result->'outstanding_invoice_ids') is distinct from 'array' then
    raise exception 'Invalid cancellation confirmation';
  end if;
  if op.checkout_snapshot is not null and (
    not coalesce(p_result->'customer_ids' ? (op.checkout_snapshot->>'customer_id'),false)
    or not coalesce(p_result->'session_ids' ? (op.checkout_snapshot->>'session_id'),false)) then
    raise exception 'Checkout not reconciled';
  end if;
  for sub_id in select jsonb_array_elements_text(p_result->'subscription_ids') loop
    if sub_id !~ '^sub_[A-Za-z0-9]+$' then raise exception 'Invalid subscription identifier'; end if;
    insert into public.deleted_billing_subscriptions as a(subscription_id,user_id,latest_record)
      values(sub_id,p_target,(select to_jsonb(s) from public.user_subscriptions s where payment_id='SUB_'||sub_id and user_id=p_target))
      on conflict(subscription_id) do update set latest_record=coalesce(excluded.latest_record,a.latest_record),updated_at=now()
      where a.user_id=excluded.user_id;
    if not found then raise exception 'Archived subscription owner mismatch'; end if;
  end loop;
  update public.billing_account_deletions set cancellation_result=p_result,cancellation_recorded_at=clock_timestamp()
    where user_id=p_target;
  insert into public.audit_logs(admin_id,action,target_table,record_id,new_data)
    values(p_actor,'billing_account_cancellation_confirmed','auth.users',p_target::text,p_result);
  return public.billing_deletion_ready(p_target);
end $function$
;
CREATE OR REPLACE FUNCTION public.refresh_city_population_after_district()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
  if tg_op='UPDATE' and new.city_id is not distinct from old.city_id then return null; end if;
  perform public.reconcile_city_population(old.city_id);
  if tg_op='UPDATE' then
    -- A moved district must not copy the former city's total into its new city.
    update public.district_filter_data set city_population=null,population=0 where district_id=new.id;
    perform public.reconcile_city_population(new.city_id);
  end if;
  return null;
end $function$
;
CREATE OR REPLACE FUNCTION public.refresh_city_population_after_metrics()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare city uuid;
begin
  if pg_trigger_depth()>1 then return null; end if;
  for city in select distinct d.city_id from public.districts d
    where d.id in (case when tg_op<>'DELETE' then new.district_id end,case when tg_op<>'INSERT' then old.district_id end)
    order by d.city_id
  loop perform public.reconcile_city_population(city); end loop;
  return null;
end $function$
;
CREATE OR REPLACE FUNCTION public.register_comparison_event(districts_payload jsonb)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare actor uuid:=auth.uid(); item jsonb; ids uuid[]:='{}'; district uuid; canonical jsonb; result jsonb:='[]';
begin
  if actor is null then raise exception 'Authentication required' using errcode='42501'; end if;
  if districts_payload is null or jsonb_typeof(districts_payload)<>'array' or octet_length(districts_payload::text)>16384 then
    raise exception 'Invalid comparison payload' using errcode='22023';
  end if;
  if jsonb_array_length(districts_payload) not between 2 and 4 then
    raise exception 'Comparison requires 2 to 4 districts' using errcode='22023';
  end if;
  for item in select value from jsonb_array_elements(districts_payload) loop
    if jsonb_typeof(item)<>'object' or jsonb_typeof(item->'id') is distinct from 'string' then
      raise exception 'Invalid district payload' using errcode='22023';
    end if;
    district:=(item->>'id')::uuid;
    if district=any(ids) then raise exception 'Duplicate district' using errcode='22023'; end if;
    ids:=array_append(ids,district);
    select jsonb_build_object('id',d.id,'city',c.name,'country',co.name) into canonical
      from public.districts d join public.cities c on c.id=d.city_id join public.countries co on co.id=c.country_id
      where d.id=district and d.is_available is true and c.is_available is true;
    if canonical is null then raise exception 'District unavailable' using errcode='22023'; end if;
    result:=result||jsonb_build_array(canonical);
  end loop;
  if not public.claim_activity_event('comparison',(select string_agg(x::text,',' order by x) from unnest(ids) x)) then return; end if;
  insert into public.user_comparison_history(user_id,districts_data) values(actor,result);
  insert into public.user_activity_logs as l(user_id,activity_date,searches_count,comparisons_count)
    values(actor,current_date,0,1) on conflict(user_id,activity_date) do update set
    comparisons_count=least(2147483647,greatest(0,coalesce(l.comparisons_count,0))::bigint+1)::integer;
  insert into public.user_stats as s(user_id,comparison_count,last_active) values(actor,1,now())
    on conflict(user_id) do update set
    comparison_count=least(2147483647,greatest(0,coalesce(s.comparison_count,0))::bigint+1)::integer,last_active=now();
end $function$
;
CREATE OR REPLACE FUNCTION public.release_billing_checkout(p_user_id uuid, p_token uuid)
 RETURNS void
 LANGUAGE sql
 SET search_path TO ''
AS $function$
 update public.billing_checkout_state set lease_token=null,lease_until=null where user_id=p_user_id and lease_token=p_token;
$function$
;
CREATE OR REPLACE FUNCTION public.release_stripe_webhook(p_subscription_id text, p_token uuid)
 RETURNS void
 LANGUAGE sql
 SET search_path TO ''
AS $function$
  update public.stripe_subscription_locks set lease_token = null, lease_until = null
  where subscription_id = p_subscription_id and lease_token = p_token;
$function$
;
CREATE OR REPLACE FUNCTION public.save_billing_checkout(p_user_id uuid, p_token uuid, p_customer text DEFAULT NULL::text, p_session text DEFAULT NULL::text, p_reset_plan text DEFAULT NULL::text, p_reset_price text DEFAULT NULL::text, p_reset_promotion text DEFAULT NULL::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare r public.billing_checkout_state%rowtype;
begin
 select * into r from public.billing_checkout_state where user_id=p_user_id for update;
 if not found or p_token is null or r.lease_token is distinct from p_token or r.lease_until <= clock_timestamp() then raise exception 'Checkout lease lost'; end if;
 if p_customer is not null and (p_customer !~ '^cus_[A-Za-z0-9]+$' or (r.customer_id is not null and r.customer_id<>p_customer)) then raise exception 'Customer mismatch'; end if;
 if p_session is not null and (p_session !~ '^cs_[A-Za-z0-9_]+$' or (r.session_id is not null and r.session_id<>p_session)) then raise exception 'Session mismatch'; end if;
 if p_reset_plan is not null then
   if p_reset_promotion is not null and p_reset_promotion !~ '^promo_[A-Za-z0-9]+$' then raise exception 'Invalid promotion'; end if;
   if p_reset_plan not in ('weekly','premium','realtor') or p_reset_price is null or p_reset_price !~ '^price_[A-Za-z0-9]+$' then raise exception 'Invalid reset'; end if;
   -- Backend may reset only after verifying the old session expired or its subscription terminated.
   update public.billing_checkout_state set attempt_id=gen_random_uuid(),attempt_created_at=clock_timestamp(),
     plan_key=p_reset_plan,price_id=p_reset_price,promotion_id=p_reset_promotion,session_id=null where user_id=p_user_id;
 else
   update public.billing_checkout_state set customer_id=coalesce(p_customer,customer_id),session_id=coalesce(p_session,session_id) where user_id=p_user_id;
 end if;
 select * into r from public.billing_checkout_state where user_id=p_user_id;
 return to_jsonb(r);
end $function$
;
CREATE OR REPLACE FUNCTION public.save_district_bundle(p_actor uuid, p_rows jsonb)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare item jsonb; district uuid; city uuid; profile public.admin_profiles;
begin
  if jsonb_typeof(p_rows)<>'array' or jsonb_array_length(p_rows) not between 1 and 1000 then raise exception 'Invalid district batch'; end if;
  select * into profile from public.admin_profiles where user_id=p_actor;
  if profile.role not in ('admin','super_admin') or profile.role is null then raise exception 'Admin required'; end if;
  if profile.role<>'super_admin' and not (coalesce(profile.allowed_tabs,'{}') && array['manual.save','parser.run_offline']) then raise exception 'Save permission required'; end if;
  if exists (
    select d.city_id from jsonb_array_elements(p_rows) r
    join public.districts d on d.id=(r->>'district_id')::uuid
    where r->'metrics'->>'city_population' is not null
    group by d.city_id having count(distinct (r->'metrics'->>'city_population')::numeric)>1
  ) then raise exception 'Conflicting city population in batch'; end if;
  -- Acquire city locks before any district/metric row lock. Population refresh
  -- touches sibling rows, so concurrent saves in a city must share this order.
  for city in select distinct d.city_id from jsonb_array_elements(p_rows) r
    join public.districts d on d.id=(r->>'district_id')::uuid
    where d.city_id is not null order by d.city_id
  loop perform pg_advisory_xact_lock(hashtextextended('city-population:'||city::text,0)); end loop;
  for item in select value from jsonb_array_elements(p_rows) order by value->>'district_id' loop
    district=(item->>'district_id')::uuid;
    select city_id into city from public.districts where id=district for update;
    if not found or (profile.role<>'super_admin' and not(city::text=any(coalesce(profile.assigned_cities::text[],'{}')))) then raise exception 'District outside assigned scope'; end if;
    if item ? 'geo' and profile.role<>'super_admin' and not(coalesce(profile.allowed_tabs,'{}') && array['manual.gis','parser.run_offline']) then raise exception 'GIS permission required'; end if;
    if item ? 'base' then
      update public.districts set name=case when item->'base' ? 'name' then item->'base'->>'name' else name end,
        is_available=case when item->'base' ? 'is_available' then (item->'base'->>'is_available')::boolean else is_available end,updated_at=now() where id=district;
    end if;
    if item ? 'geo' then perform public.write_district_record('district_geo_data',(item->'geo')||jsonb_build_object('district_id',district)); end if;
    if item ? 'photo' then perform public.write_district_record('district_photos',(item->'photo')||jsonb_build_object('district_id',district,'is_main',true,'updated_at',now())); end if;
    if item ? 'metrics' then perform public.write_district_record('district_filter_data',(item->'metrics')||jsonb_build_object('district_id',district,'last_updated',now())); end if;
    insert into public.audit_logs(admin_id,action,target_table,record_id,new_data)
      values(p_actor,'save_district','districts',district::text,jsonb_build_object('sections',array(select jsonb_object_keys(item))));
  end loop;
end $function$
;
CREATE OR REPLACE FUNCTION public.save_global_notification(p_actor uuid, p_action text, p_payload jsonb)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare target uuid;
begin
  perform pg_advisory_xact_lock(hashtextextended('city-map:notifications',0));
  if p_actor is null or jsonb_typeof(p_payload)<>'object' or jsonb_typeof(p_payload->'is_active')<>'boolean' then
    raise exception 'Invalid notification payload';
  end if;
  if p_action='create' then
    if char_length(btrim(coalesce(p_payload->>'message',''))) not between 1 and 500 then raise exception 'Invalid notification message'; end if;
    if exists(select 1 from public.global_notifications where created_by=p_actor and created_at>now()-interval '1 minute') then raise exception 'Notification rate limit exceeded'; end if;
    if (p_payload->>'is_active')::boolean then update public.global_notifications set is_active=false where is_active; end if;
    insert into public.global_notifications(message,type,is_active,created_by)
      values(p_payload->>'message',p_payload->>'type',(p_payload->>'is_active')::boolean,p_actor) returning id into target;
  elsif p_action='update_status' then
    target=(p_payload->>'id')::uuid;
    if not exists(select 1 from public.global_notifications where id=target) then raise exception 'Notification not found'; end if;
    if (p_payload->>'is_active')::boolean then update public.global_notifications set is_active=false where is_active; end if;
    update public.global_notifications set is_active=(p_payload->>'is_active')::boolean where id=target;
  else raise exception 'Invalid notification action'; end if;
  return target;
end $function$
;
CREATE OR REPLACE FUNCTION public.set_admin_role(p_actor uuid, p_target uuid, p_role text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
  if p_actor=p_target or p_role not in ('user','admin','super_admin') or p_role is null then raise exception 'Invalid role change'; end if;
  if not exists(select 1 from public.admin_profiles where user_id=p_actor and role='super_admin') then raise exception 'Super admin required'; end if;
  perform 1 from auth.users where id=p_target for update;
  if not found then raise exception 'User not found'; end if;
  insert into public.admin_profiles(user_id,role,allowed_tabs) values(p_target,p_role,array['dashboard'])
    on conflict(user_id) do update set role=excluded.role;
  update auth.users set raw_app_meta_data=coalesce(raw_app_meta_data,'{}')||jsonb_build_object('role',p_role),updated_at=now() where id=p_target;
  insert into public.audit_logs(admin_id,action,target_table,record_id,new_data)
    values(p_actor,'update_role','admin_profiles',p_target::text,jsonb_build_object('role',p_role));
end $function$
;
CREATE OR REPLACE FUNCTION public.sync_activity_stats()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
DECLARE
  delta_searches integer := 0;
  delta_comparisons integer := 0;
BEGIN
  IF (TG_OP = 'INSERT') THEN
    delta_searches := NEW.searches_count;
    delta_comparisons := NEW.comparisons_count;
  ELSIF (TG_OP = 'UPDATE') THEN
    delta_searches := NEW.searches_count - OLD.searches_count;
    delta_comparisons := NEW.comparisons_count - OLD.comparisons_count;
  END IF;

  UPDATE public.user_stats
  SET 
    search_count = search_count + delta_searches,
    comparison_count = comparison_count + delta_comparisons,
    last_active = now(),
    updated_at = now()
  WHERE user_id = NEW.user_id;

  IF NOT FOUND THEN
    INSERT INTO public.user_stats (user_id, search_count, comparison_count, last_active)
    VALUES (NEW.user_id, delta_searches, delta_comparisons, now());
  END IF;
  
  RETURN NEW;
END;
$function$
;
CREATE OR REPLACE FUNCTION public.track_district_visit(district_data jsonb)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare actor uuid:=auth.uid(); district uuid; canonical jsonb; favorite jsonb;
begin
  if actor is null then raise exception 'Authentication required' using errcode='42501'; end if;
  if district_data is null or jsonb_typeof(district_data)<>'object' or octet_length(district_data::text)>4096
    or jsonb_typeof(district_data->'id') is distinct from 'string' then
    raise exception 'Invalid district payload' using errcode='22023';
  end if;
  district:=(district_data->>'id')::uuid;
  select jsonb_build_object('id',d.id,'city',c.name,'country',co.name) into canonical
    from public.districts d join public.cities c on c.id=d.city_id join public.countries co on co.id=c.country_id
    where d.id=district and d.is_available is true and c.is_available is true;
  if canonical is null then raise exception 'District unavailable' using errcode='22023'; end if;
  if not public.claim_activity_event('visit',district::text) then return; end if;
  insert into public.user_district_visits as v(user_id,district_id,visit_count,last_visited_at,district_data)
    values(actor,district,1,now(),canonical) on conflict(user_id,district_id) do update set
    visit_count=least(2147483647,greatest(0,coalesce(v.visit_count,0))::bigint+1)::integer,
    last_visited_at=now(),district_data=excluded.district_data;
  insert into public.user_activity_logs as l(user_id,activity_date,searches_count,comparisons_count)
    values(actor,current_date,1,0) on conflict(user_id,activity_date) do update set
    searches_count=least(2147483647,greatest(0,coalesce(l.searches_count,0))::bigint+1)::integer;
  -- Resolve historical favorites from geography too; never replay old client JSON.
  select jsonb_build_object('id',d.id,'city',c.name,'country',co.name) into favorite
    from public.user_district_visits v join public.districts d on d.id=v.district_id
    join public.cities c on c.id=d.city_id join public.countries co on co.id=c.country_id
    where v.user_id=actor and d.is_available is true and c.is_available is true
    order by v.visit_count desc,v.last_visited_at desc,d.id limit 1;
  insert into public.user_stats as s(user_id,viewed_districts_count,favorite_district,last_active)
    values(actor,1,favorite,now()) on conflict(user_id) do update set
    viewed_districts_count=least(2147483647,greatest(0,coalesce(s.viewed_districts_count,0))::bigint+1)::integer,
    favorite_district=favorite,last_active=now();
end $function$
;
CREATE OR REPLACE FUNCTION public.track_user_activity(activity_type text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
DECLARE
  current_date_val DATE := CURRENT_DATE;
BEGIN
  -- А. Пишемо в щоденник (user_activity_logs) для графіка
  INSERT INTO public.user_activity_logs (user_id, activity_date, searches_count, comparisons_count)
  VALUES (
    auth.uid(), 
    current_date_val, 
    CASE WHEN activity_type = 'search' THEN 1 ELSE 0 END,
    CASE WHEN activity_type = 'compare' THEN 1 ELSE 0 END
  )
  ON CONFLICT (user_id, activity_date)
  DO UPDATE SET 
    searches_count = user_activity_logs.searches_count + CASE WHEN activity_type = 'search' THEN 1 ELSE 0 END,
    comparisons_count = user_activity_logs.comparisons_count + CASE WHEN activity_type = 'compare' THEN 1 ELSE 0 END;

  -- Б. Оновлюємо загальні цифри в user_stats
  UPDATE public.user_stats
  SET 
    search_count = search_count + CASE WHEN activity_type = 'search' THEN 1 ELSE 0 END,
    comparison_count = comparison_count + CASE WHEN activity_type = 'compare' THEN 1 ELSE 0 END,
    last_active = NOW()
  WHERE user_id = auth.uid();

  -- В. Якщо статистики немає - створюємо
  IF NOT FOUND THEN
    INSERT INTO public.user_stats (user_id, search_count, comparison_count, last_active)
    VALUES (
      auth.uid(), 
      CASE WHEN activity_type = 'search' THEN 1 ELSE 0 END,
      CASE WHEN activity_type = 'compare' THEN 1 ELSE 0 END,
      NOW()
    );
  END IF;
END;
$function$
;
CREATE OR REPLACE FUNCTION public.update_districts_updated_at()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO 'public', 'pg_temp'
AS $function$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$function$
;
CREATE OR REPLACE FUNCTION public.update_parser_job(p_id uuid, p_token uuid, p_config jsonb)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
  update public.parser_jobs set
    lease_until=now()+interval '5 minutes',
    status=coalesce(p_config->>'status',status),
    config=coalesce(p_config-'leaseToken',config),
    results=case when p_config ? 'results' then p_config->'results' else results end,
    progress=coalesce((p_config->>'progress')::integer,progress),
    error_message=case when p_config is null then error_message else p_config->>'error' end,
    completed_at=case when p_config->>'status' in ('completed','failed') then now() else completed_at end
    where id=p_id and lease_token=p_token and lease_until>now() and status='running';
  if not found then raise exception 'Parser lease lost'; end if;
end $function$
;
CREATE OR REPLACE FUNCTION public.update_saved_districts_count()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
BEGIN
  IF (TG_OP = 'INSERT') THEN
    -- Якщо додали район: збільшуємо лічильник у таблиці статистики
    UPDATE public.user_stats
    SET saved_districts_count = saved_districts_count + 1,
        updated_at = now()
    WHERE user_id = NEW.user_id;
    
    -- Якщо раптом для цього юзера ще немає статистики, створюємо її
    IF NOT FOUND THEN
      INSERT INTO public.user_stats (user_id, saved_districts_count)
      VALUES (NEW.user_id, 1);
    END IF;
    
    RETURN NEW;
    
  ELSIF (TG_OP = 'DELETE') THEN
    -- Якщо видалили район: зменшуємо лічильник
    UPDATE public.user_stats
    SET saved_districts_count = GREATEST(0, saved_districts_count - 1),
        updated_at = now()
    WHERE user_id = OLD.user_id;
    
    RETURN OLD;
  END IF;
  
  RETURN NULL;
END;
$function$
;
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO 'public', 'pg_temp'
AS $function$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$function$
;
CREATE OR REPLACE FUNCTION public.update_user_stats_updated_at()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO 'public', 'pg_temp'
AS $function$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$function$
;
CREATE OR REPLACE FUNCTION public.update_user_time(seconds integer)
 RETURNS void
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
begin
  perform public.increment_user_time(seconds);
end $function$
;
CREATE OR REPLACE FUNCTION public.validate_district_field_column()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
begin
  if new.field_code ~ '^[a-z][a-z0-9_]*$' and (
    new.field_code in ('id','district_id','created_at','updated_at','last_updated','data_updated_at')
    or not exists(select 1 from pg_catalog.pg_attribute where attrelid='public.district_filter_data'::regclass
      and attname=new.field_code and attnum>0 and not attisdropped and attgenerated='')
  ) then raise exception 'Field requires an existing district metric column' using errcode='23514'; end if;
  return new;
end $function$
;
CREATE OR REPLACE FUNCTION public.write_district_record(p_table text, p_data jsonb)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare cols text; updates text; key text;
begin
  if p_table not in ('district_filter_data','district_geo_data','district_photos') or jsonb_typeof(p_data)<>'object' then raise exception 'Invalid district record'; end if;
  for key in select jsonb_object_keys(p_data) loop
    if key='id' or not exists(select 1 from pg_attribute where attrelid=to_regclass('public.'||p_table) and attname=key and attnum>0 and not attisdropped and attgenerated='') then
      raise exception 'Invalid district column: %',key;
    end if;
  end loop;
  select string_agg(format('%I',k),',' order by k),string_agg(format('%I=excluded.%I',k,k),',' order by k) filter(where k<>'district_id')
    into cols,updates from jsonb_object_keys(p_data) k;
  if updates is null then return; end if;
  execute format('insert into public.%I (%s) select %s from jsonb_populate_record(null::public.%I,$1) on conflict(district_id) do update set %s',p_table,cols,cols,p_table,updates) using p_data;
end $function$
;
-- view
create or replace view public.popular_cities_view as  SELECT c.id AS city_id,
    c.name AS city_name,
    c.is_available,
    co.name AS country_name,
    ( SELECT count(*) AS count
           FROM districts d
          WHERE ((d.city_id = c.id) AND d.is_available)) AS districts_count,
    COALESCE(( SELECT sum(v.visit_count) AS sum
           FROM (user_district_visits v
             JOIN districts d ON ((d.id = v.district_id)))
          WHERE ((d.city_id = c.id) AND d.is_available)), (0)::bigint) AS total_visits
   FROM (cities c
     JOIN countries co ON ((co.id = c.country_id)))
  WHERE c.is_available;
-- triggers
CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION handle_new_user();
CREATE TRIGGER on_favorite_change AFTER INSERT OR DELETE ON public.favorite_districts FOR EACH ROW EXECUTE FUNCTION update_saved_districts_count();
CREATE TRIGGER release_admin_audit AFTER INSERT OR DELETE OR UPDATE ON public.admin_profiles FOR EACH ROW EXECUTE FUNCTION audit_admin_row_mutation();
CREATE TRIGGER release_admin_audit AFTER INSERT OR DELETE OR UPDATE ON public.contacts_messages FOR EACH ROW EXECUTE FUNCTION audit_admin_row_mutation();
CREATE TRIGGER release_admin_audit AFTER INSERT OR DELETE OR UPDATE ON public.district_comments FOR EACH ROW EXECUTE FUNCTION audit_admin_row_mutation();
CREATE TRIGGER release_admin_audit AFTER INSERT OR DELETE OR UPDATE ON public.field_groups FOR EACH ROW EXECUTE FUNCTION audit_admin_row_mutation();
CREATE TRIGGER release_admin_audit AFTER INSERT OR DELETE OR UPDATE ON public.fields_config FOR EACH ROW EXECUTE FUNCTION audit_admin_row_mutation();
CREATE TRIGGER release_admin_audit AFTER INSERT OR DELETE OR UPDATE ON public.global_notifications FOR EACH ROW EXECUTE FUNCTION audit_admin_row_mutation();
CREATE TRIGGER release_admin_audit AFTER INSERT OR DELETE OR UPDATE ON public.scraper_rules FOR EACH ROW EXECUTE FUNCTION audit_admin_row_mutation();
CREATE TRIGGER release_admin_audit AFTER INSERT OR DELETE OR UPDATE ON public.translations FOR EACH ROW EXECUTE FUNCTION audit_admin_row_mutation();
CREATE TRIGGER release_auth_user_delete_audit AFTER DELETE ON auth.users FOR EACH ROW EXECUTE FUNCTION audit_auth_user_deletion();
CREATE TRIGGER release_billing_account_delete BEFORE DELETE ON auth.users FOR EACH ROW EXECUTE FUNCTION guard_billing_account_deletion();
CREATE TRIGGER release_capture_population BEFORE INSERT OR UPDATE ON public.district_filter_data FOR EACH ROW EXECUTE FUNCTION capture_city_population();
CREATE TRIGGER release_comment_quota BEFORE INSERT ON public.district_comments FOR EACH ROW EXECUTE FUNCTION limit_district_comment_writes();
CREATE TRIGGER release_field_column BEFORE INSERT OR UPDATE OF field_code, is_active ON public.fields_config FOR EACH ROW EXECUTE FUNCTION validate_district_field_column();
CREATE TRIGGER release_refresh_district_population AFTER DELETE OR UPDATE OF city_id ON public.districts FOR EACH ROW EXECUTE FUNCTION refresh_city_population_after_district();
CREATE TRIGGER release_refresh_population AFTER INSERT OR DELETE OR UPDATE ON public.district_filter_data FOR EACH ROW EXECUTE FUNCTION refresh_city_population_after_metrics();
CREATE TRIGGER tr_remove_city_from_admins AFTER DELETE ON public.cities FOR EACH ROW EXECUTE FUNCTION fn_remove_city_from_admins();
CREATE TRIGGER update_district_photos_updated_at_trigger BEFORE UPDATE ON public.district_photos FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_district_ratings_trigger BEFORE INSERT OR UPDATE ON public.district_filter_data FOR EACH ROW EXECUTE FUNCTION calculate_district_ratings();
CREATE TRIGGER update_districts_updated_at_trigger BEFORE UPDATE ON public.districts FOR EACH ROW EXECUTE FUNCTION update_districts_updated_at();
-- policies
drop policy if exists "Admins can view all subscriptions" on public.user_subscriptions; create policy "Admins can view all subscriptions" on public.user_subscriptions as PERMISSIVE for SELECT to authenticated using ((((auth.jwt() -> 'app_metadata'::text) ->> 'role'::text) = ANY (ARRAY['admin'::text, 'super_admin'::text])));
drop policy if exists "Allow authenticated insert comments" on public.district_comments; create policy "Allow authenticated insert comments" on public.district_comments as PERMISSIVE for INSERT to authenticated with check ((auth.uid() = user_id));
drop policy if exists "Allow public read access for cities" on public.cities; create policy "Allow public read access for cities" on public.cities as PERMISSIVE for SELECT to public using (true);
drop policy if exists "Allow public read access for countries" on public.countries; create policy "Allow public read access for countries" on public.countries as PERMISSIVE for SELECT to public using (true);
drop policy if exists "Allow public read access for districts" on public.districts; create policy "Allow public read access for districts" on public.districts as PERMISSIVE for SELECT to public using (true);
drop policy if exists "Allow public read access for geography" on public.cities; create policy "Allow public read access for geography" on public.cities as PERMISSIVE for SELECT to public using (true);
drop policy if exists "Allow public read access for geography" on public.countries; create policy "Allow public read access for geography" on public.countries as PERMISSIVE for SELECT to public using (true);
drop policy if exists "Allow public read access for geography" on public.districts; create policy "Allow public read access for geography" on public.districts as PERMISSIVE for SELECT to public using (true);
drop policy if exists "Allow public read access for photos" on public.district_photos; create policy "Allow public read access for photos" on public.district_photos as PERMISSIVE for SELECT to public using (true);
drop policy if exists "Allow public read access" on public.translations; create policy "Allow public read access" on public.translations as PERMISSIVE for SELECT to public using (true);
drop policy if exists "Allow public read active notifications" on public.global_notifications; create policy "Allow public read active notifications" on public.global_notifications as PERMISSIVE for SELECT to public using ((is_active = true));
drop policy if exists "Allow public read of visible comments" on public.district_comments; create policy "Allow public read of visible comments" on public.district_comments as PERMISSIVE for SELECT to public using ((is_hidden = false));
drop policy if exists "Allow public select" on public.translations; create policy "Allow public select" on public.translations as PERMISSIVE for SELECT to public using (true);
drop policy if exists "Allow service role access" on public.parser_jobs; create policy "Allow service role access" on public.parser_jobs as PERMISSIVE for ALL to public using ((auth.role() = 'service_role'::text));
drop policy if exists "Enable select for users based on user_id" on public.user_subscriptions; create policy "Enable select for users based on user_id" on public.user_subscriptions as PERMISSIVE for SELECT to public using ((auth.uid() = user_id));
drop policy if exists "Only super_admin can delete" on public.translations; create policy "Only super_admin can delete" on public.translations as PERMISSIVE for DELETE to public using (is_super_admin());
drop policy if exists "Only super_admin can insert" on public.translations; create policy "Only super_admin can insert" on public.translations as PERMISSIVE for INSERT to public with check (is_super_admin());
drop policy if exists "Only super_admin can update" on public.translations; create policy "Only super_admin can update" on public.translations as PERMISSIVE for UPDATE to public using (is_super_admin()) with check (is_super_admin());
drop policy if exists "Service role full access" on public.user_subscriptions; create policy "Service role full access" on public.user_subscriptions as PERMISSIVE for ALL to service_role using (true) with check (true);
drop policy if exists "Users can delete their own avatar" on storage.objects; create policy "Users can delete their own avatar" on storage.objects as PERMISSIVE for DELETE to authenticated using (((bucket_id = 'avatars'::text) AND ((auth.uid())::text = (storage.foldername(name))[1])));
drop policy if exists "Users can manage own favorites" on public.favorite_districts; create policy "Users can manage own favorites" on public.favorite_districts as PERMISSIVE for ALL to public using ((auth.uid() = user_id));
drop policy if exists "Users can manage own tracked districts" on public.user_tracked_districts; create policy "Users can manage own tracked districts" on public.user_tracked_districts as PERMISSIVE for ALL to public using ((auth.uid() = user_id));
drop policy if exists "Users can manage their own favorites" on public.favorite_districts; create policy "Users can manage their own favorites" on public.favorite_districts as PERMISSIVE for ALL to authenticated using ((auth.uid() = user_id)) with check ((auth.uid() = user_id));
drop policy if exists "Users can manage their own tracked districts" on public.user_tracked_districts; create policy "Users can manage their own tracked districts" on public.user_tracked_districts as PERMISSIVE for ALL to authenticated using ((auth.uid() = user_id)) with check ((auth.uid() = user_id));
drop policy if exists "Users can see own subscriptions" on public.user_subscriptions; create policy "Users can see own subscriptions" on public.user_subscriptions as PERMISSIVE for SELECT to authenticated using ((auth.uid() = user_id));
drop policy if exists "Users can update their own avatar" on storage.objects; create policy "Users can update their own avatar" on storage.objects as PERMISSIVE for UPDATE to authenticated using (((bucket_id = 'avatars'::text) AND ((auth.uid())::text = (storage.foldername(name))[1])));
drop policy if exists "Users can upload their own avatar" on storage.objects; create policy "Users can upload their own avatar" on storage.objects as PERMISSIVE for INSERT to authenticated with check (((bucket_id = 'avatars'::text) AND ((auth.uid())::text = (storage.foldername(name))[1])));
drop policy if exists "Users can view own subscriptions" on public.user_subscriptions; create policy "Users can view own subscriptions" on public.user_subscriptions as PERMISSIVE for SELECT to authenticated using ((auth.uid() = user_id));
drop policy if exists "Users can view their own avatar" on storage.objects; create policy "Users can view their own avatar" on storage.objects as PERMISSIVE for SELECT to authenticated using (((bucket_id = 'avatars'::text) AND ((auth.uid())::text = (storage.foldername(name))[1])));
drop policy if exists "Users can view their own subscriptions" on public.user_subscriptions; create policy "Users can view their own subscriptions" on public.user_subscriptions as PERMISSIVE for SELECT to public using ((auth.uid() = user_id));
drop policy if exists activity_owner_read on public.user_activity_logs; create policy activity_owner_read on public.user_activity_logs as PERMISSIVE for SELECT to authenticated using ((user_id = ( SELECT auth.uid() AS uid)));
drop policy if exists activity_owner_read on public.user_comparison_history; create policy activity_owner_read on public.user_comparison_history as PERMISSIVE for SELECT to authenticated using ((user_id = ( SELECT auth.uid() AS uid)));
drop policy if exists activity_owner_read on public.user_district_visits; create policy activity_owner_read on public.user_district_visits as PERMISSIVE for SELECT to authenticated using ((user_id = ( SELECT auth.uid() AS uid)));
drop policy if exists configuration_fields_read on public.fields_config; create policy configuration_fields_read on public.fields_config as PERMISSIVE for SELECT to anon,authenticated using (true);
drop policy if exists configuration_groups_read on public.field_groups; create policy configuration_groups_read on public.field_groups as PERMISSIVE for SELECT to anon,authenticated using (true);
drop policy if exists contact_api_only_insert on public.contacts_messages; create policy contact_api_only_insert on public.contacts_messages as RESTRICTIVE for INSERT to anon,authenticated with check (false);
drop policy if exists district_photos_editor_insert on storage.objects; create policy district_photos_editor_insert on storage.objects as PERMISSIVE for INSERT to authenticated with check (((bucket_id = 'district-photos'::text) AND can_upload_district_photo(name)));
drop policy if exists feedback_owner_insert on storage.objects; create policy feedback_owner_insert on storage.objects as PERMISSIVE for INSERT to authenticated with check (((bucket_id = 'feedback_images'::text) AND (owner_id = ( SELECT (auth.uid())::text AS uid))));
drop policy if exists own_admin_profile_read on public.admin_profiles; create policy own_admin_profile_read on public.admin_profiles as PERMISSIVE for SELECT to authenticated using ((user_id = ( SELECT auth.uid() AS uid)));
drop policy if exists owner_delete_favorites on public.favorite_districts; create policy owner_delete_favorites on public.favorite_districts as PERMISSIVE for DELETE to authenticated using ((auth.uid() = user_id));
drop policy if exists owner_delete_tracked on public.user_tracked_districts; create policy owner_delete_tracked on public.user_tracked_districts as PERMISSIVE for DELETE to authenticated using ((auth.uid() = user_id));
drop policy if exists owner_insert_favorites on public.favorite_districts; create policy owner_insert_favorites on public.favorite_districts as PERMISSIVE for INSERT to authenticated with check ((auth.uid() = user_id));
drop policy if exists owner_insert_tracked on public.user_tracked_districts; create policy owner_insert_tracked on public.user_tracked_districts as PERMISSIVE for INSERT to authenticated with check ((auth.uid() = user_id));
drop policy if exists owner_select_favorites on public.favorite_districts; create policy owner_select_favorites on public.favorite_districts as PERMISSIVE for SELECT to authenticated using ((auth.uid() = user_id));
drop policy if exists owner_select_tracked on public.user_tracked_districts; create policy owner_select_tracked on public.user_tracked_districts as PERMISSIVE for SELECT to authenticated using ((auth.uid() = user_id));
drop policy if exists public_view_cities on public.cities; create policy public_view_cities on public.cities as PERMISSIVE for SELECT to public using (true);
drop policy if exists public_view_countries on public.countries; create policy public_view_countries on public.countries as PERMISSIVE for SELECT to public using (true);
drop policy if exists public_view_districts on public.districts; create policy public_view_districts on public.districts as PERMISSIVE for SELECT to public using (true);
drop policy if exists public_view_photos on public.district_photos; create policy public_view_photos on public.district_photos as PERMISSIVE for SELECT to public using (true);
drop policy if exists raw_filter_data_server_only on public.district_filter_data; create policy raw_filter_data_server_only on public.district_filter_data as RESTRICTIVE for ALL to anon,authenticated using (false) with check (false);
drop policy if exists raw_geo_data_server_only on public.district_geo_data; create policy raw_geo_data_server_only on public.district_geo_data as RESTRICTIVE for ALL to anon,authenticated using (false) with check (false);
drop policy if exists release_private_district_photos on storage.objects; create policy release_private_district_photos on storage.objects as RESTRICTIVE for SELECT to anon,authenticated using ((bucket_id <> 'district-photos'::text));
drop policy if exists release_visible_districts on public.districts; create policy release_visible_districts on public.districts as RESTRICTIVE for SELECT to anon,authenticated using ((is_available = true));
drop policy if exists release_visible_photos on public.district_photos; create policy release_visible_photos on public.district_photos as RESTRICTIVE for SELECT to anon,authenticated using ((EXISTS ( SELECT 1
   FROM districts d
  WHERE ((d.id = district_photos.district_id) AND d.is_available))));
drop policy if exists user_stats_owner_consent_insert on public.user_stats; create policy user_stats_owner_consent_insert on public.user_stats as PERMISSIVE for INSERT to authenticated with check ((user_id = ( SELECT auth.uid() AS uid)));
drop policy if exists user_stats_owner_consent_update on public.user_stats; create policy user_stats_owner_consent_update on public.user_stats as PERMISSIVE for UPDATE to authenticated using ((user_id = ( SELECT auth.uid() AS uid))) with check ((user_id = ( SELECT auth.uid() AS uid)));
drop policy if exists user_stats_owner_read on public.user_stats; create policy user_stats_owner_read on public.user_stats as PERMISSIVE for SELECT to authenticated using ((user_id = ( SELECT auth.uid() AS uid)));
-- table grants
revoke all on all tables in schema public from anon, authenticated, service_role;
grant DELETE, INSERT, SELECT, UPDATE, TRUNCATE, REFERENCES, TRIGGER on public.user_subscriptions to anon;
grant DELETE, REFERENCES, TRIGGER, INSERT, SELECT, UPDATE, TRUNCATE on public.district_comments to authenticated;
grant DELETE, TRIGGER, REFERENCES, INSERT, SELECT, TRUNCATE, UPDATE on public.user_district_visits to service_role;
grant DELETE, TRUNCATE, UPDATE, INSERT, TRIGGER, REFERENCES, SELECT on public.districts to service_role;
grant DELETE, UPDATE, SELECT, TRIGGER, REFERENCES, TRUNCATE, INSERT on public.favorite_districts to authenticated;
grant INSERT, REFERENCES, TRIGGER, TRUNCATE, DELETE, UPDATE, SELECT on public.district_comments to anon;
grant INSERT, SELECT, TRIGGER, REFERENCES, TRUNCATE, DELETE, UPDATE on public.user_tracked_districts to service_role;
grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER on public.scraper_rules to service_role;
grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER on public.translations to anon;
grant INSERT, TRIGGER, REFERENCES, TRUNCATE, DELETE, UPDATE, SELECT on public.global_notifications to service_role;
grant INSERT, TRIGGER, REFERENCES, TRUNCATE, DELETE, UPDATE, SELECT on public.translations to service_role;
grant REFERENCES, INSERT, SELECT, UPDATE, DELETE, TRIGGER, TRUNCATE on public.audit_logs to service_role;
grant REFERENCES, INSERT, SELECT, UPDATE, DELETE, TRUNCATE, TRIGGER on public.contacts_messages to service_role;
grant REFERENCES, INSERT, SELECT, UPDATE, DELETE, TRUNCATE, TRIGGER on public.favorite_districts to service_role;
grant REFERENCES, TRIGGER, INSERT, SELECT, TRUNCATE, DELETE, UPDATE on public.user_comparison_history to service_role;
grant SELECT on public.admin_profiles to anon;
grant SELECT on public.admin_profiles to authenticated;
grant SELECT on public.cities to anon;
grant SELECT on public.cities to authenticated;
grant SELECT on public.city_population_totals to service_role;
grant SELECT on public.countries to anon;
grant SELECT on public.countries to authenticated;
grant SELECT on public.district_photos to anon;
grant SELECT on public.district_photos to authenticated;
grant SELECT on public.districts to anon;
grant SELECT on public.districts to authenticated;
grant SELECT on public.field_groups to anon;
grant SELECT on public.field_groups to authenticated;
grant SELECT on public.fields_config to anon;
grant SELECT on public.fields_config to authenticated;
grant SELECT on public.global_notifications to anon;
grant SELECT on public.global_notifications to authenticated;
grant SELECT on public.manual_gift_operations to service_role;
grant SELECT on public.user_activity_logs to authenticated;
grant SELECT on public.user_comparison_history to authenticated;
grant SELECT on public.user_district_visits to authenticated;
grant SELECT on public.user_stats to authenticated;
grant SELECT, DELETE, TRUNCATE, REFERENCES, TRIGGER, INSERT, UPDATE on public.fields_config to service_role;
grant SELECT, DELETE, TRUNCATE, REFERENCES, TRIGGER, UPDATE, INSERT on public.popular_cities_view to authenticated;
grant SELECT, INSERT, TRIGGER, REFERENCES, TRUNCATE, DELETE, UPDATE on public.ai_request_usage to service_role;
grant SELECT, INSERT, TRIGGER, REFERENCES, TRUNCATE, DELETE, UPDATE on public.billing_checkout_state to service_role;
grant SELECT, INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER on public.translations to authenticated;
grant SELECT, TRIGGER, REFERENCES, TRUNCATE, DELETE, UPDATE, INSERT on public.popular_cities_view to service_role;
grant SELECT, TRIGGER, UPDATE, DELETE, TRUNCATE, INSERT, REFERENCES on public.district_filter_data to service_role;
grant SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, INSERT on public.user_tracked_districts to authenticated;
grant SELECT, UPDATE, DELETE, TRUNCATE, TRIGGER, REFERENCES, INSERT on public.admin_profiles to service_role;
grant TRIGGER, DELETE, UPDATE, SELECT, INSERT, TRUNCATE, REFERENCES on public.user_activity_logs to service_role;
grant TRIGGER, INSERT, SELECT, TRUNCATE, REFERENCES, UPDATE, DELETE on public.cities to service_role;
grant TRIGGER, INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES on public.feedback_deletion_jobs to service_role;
grant TRIGGER, REFERENCES, TRUNCATE, DELETE, UPDATE, SELECT, INSERT on public.ai_system_logs to service_role;
grant TRIGGER, REFERENCES, TRUNCATE, DELETE, UPDATE, SELECT, INSERT on public.district_photos to service_role;
grant TRIGGER, REFERENCES, TRUNCATE, DELETE, UPDATE, SELECT, INSERT on public.user_subscriptions to service_role;
grant TRIGGER, SELECT, UPDATE, INSERT, DELETE, TRUNCATE, REFERENCES on public.field_groups to service_role;
grant TRIGGER, TRUNCATE, DELETE, UPDATE, INSERT, SELECT, REFERENCES on public.contact_request_limits to service_role;
grant TRIGGER, TRUNCATE, REFERENCES, INSERT, SELECT, UPDATE, DELETE on public.countries to service_role;
grant TRIGGER, UPDATE, REFERENCES, SELECT, INSERT, TRUNCATE, DELETE on public.user_stats to service_role;
grant TRUNCATE, DELETE, INSERT, TRIGGER, REFERENCES, SELECT, UPDATE on public.parser_jobs to service_role;
grant TRUNCATE, DELETE, UPDATE, SELECT, INSERT, TRIGGER, REFERENCES on public.district_geo_data to service_role;
grant UPDATE, DELETE, INSERT, TRUNCATE, REFERENCES, TRIGGER, SELECT on public.user_tracked_districts to anon;
grant UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, INSERT, SELECT on public.stripe_subscription_locks to service_role;
grant UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, INSERT, SELECT on public.user_subscriptions to authenticated;
grant UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, SELECT, INSERT on public.stripe_webhook_receipts to service_role;
grant UPDATE, SELECT, INSERT, DELETE, TRUNCATE, REFERENCES, TRIGGER on public.favorite_districts to anon;
grant UPDATE, SELECT, INSERT, TRIGGER, REFERENCES, TRUNCATE, DELETE on public.district_comments to service_role;
grant UPDATE, SELECT, INSERT, TRIGGER, REFERENCES, TRUNCATE, DELETE on public.popular_cities_view to anon;
