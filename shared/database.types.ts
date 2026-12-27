export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "13.0.4"
  }
  public: {
    Tables: {
      activity_event_limits: {
        Row: {
          activity_day: string
          day_count: number
          event_kind: string
          last_accepted_at: string | null
          last_signature: string | null
          minute_count: number
          minute_started_at: string
          user_id: string
        }
        Insert: {
          activity_day: string
          day_count?: number
          event_kind: string
          last_accepted_at?: string | null
          last_signature?: string | null
          minute_count?: number
          minute_started_at: string
          user_id: string
        }
        Update: {
          activity_day?: string
          day_count?: number
          event_kind?: string
          last_accepted_at?: string | null
          last_signature?: string | null
          minute_count?: number
          minute_started_at?: string
          user_id?: string
        }
        Relationships: []
      }
      admin_profiles: {
        Row: {
          allowed_tabs: string[] | null
          assigned_cities: string[] | null
          created_at: string | null
          role: string
          updated_at: string | null
          user_id: string
        }
        Insert: {
          allowed_tabs?: string[] | null
          assigned_cities?: string[] | null
          created_at?: string | null
          role?: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          allowed_tabs?: string[] | null
          assigned_cities?: string[] | null
          created_at?: string | null
          role?: string
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      admin_promo_operations: {
        Row: {
          action: string
          actor_id: string
          completed_at: string | null
          created_at: string
          last_checked_at: string | null
          operation_key: string
          payload: Json
          result: Json | null
        }
        Insert: {
          action: string
          actor_id: string
          completed_at?: string | null
          created_at?: string
          last_checked_at?: string | null
          operation_key: string
          payload: Json
          result?: Json | null
        }
        Update: {
          action?: string
          actor_id?: string
          completed_at?: string | null
          created_at?: string
          last_checked_at?: string | null
          operation_key?: string
          payload?: Json
          result?: Json | null
        }
        Relationships: []
      }
      admin_user_deletions: {
        Row: {
          completed_at: string | null
          requested_at: string
          requested_by: string
          target_user_id: string
        }
        Insert: {
          completed_at?: string | null
          requested_at?: string
          requested_by: string
          target_user_id: string
        }
        Update: {
          completed_at?: string | null
          requested_at?: string
          requested_by?: string
          target_user_id?: string
        }
        Relationships: []
      }
      ai_request_usage: {
        Row: {
          request_count: number
          user_id: string
          window_seconds: number
          window_start: string
        }
        Insert: {
          request_count?: number
          user_id: string
          window_seconds: number
          window_start: string
        }
        Update: {
          request_count?: number
          user_id?: string
          window_seconds?: number
          window_start?: string
        }
        Relationships: []
      }
      ai_settings: {
        Row: { enabled: boolean; id: boolean; updated_at: string; updated_by: string | null }
        Insert: { enabled?: boolean; id?: boolean; updated_at?: string; updated_by?: string | null }
        Update: { enabled?: boolean; id?: boolean; updated_at?: string; updated_by?: string | null }
        Relationships: []
      }
      ai_system_logs: {
        Row: {
          created_at: string | null
          id: string
          log_type: string
          prompt: string | null
          response: string | null
          system_action: string | null
          user_email: string | null
          user_id: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          log_type?: string
          prompt?: string | null
          response?: string | null
          system_action?: string | null
          user_email?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          log_type?: string
          prompt?: string | null
          response?: string | null
          system_action?: string | null
          user_email?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      audit_logs: {
        Row: {
          action: string
          actor_id: string | null
          admin_id: string | null
          created_at: string | null
          id: string
          new_data: Json | null
          old_data: Json | null
          record_id: string | null
          target_table: string | null
        }
        Insert: {
          action: string
          actor_id?: string | null
          admin_id?: string | null
          created_at?: string | null
          id?: string
          new_data?: Json | null
          old_data?: Json | null
          record_id?: string | null
          target_table?: string | null
        }
        Update: {
          action?: string
          actor_id?: string | null
          admin_id?: string | null
          created_at?: string | null
          id?: string
          new_data?: Json | null
          old_data?: Json | null
          record_id?: string | null
          target_table?: string | null
        }
        Relationships: []
      }
      billing_account_deletions: {
        Row: {
          cancellation_recorded_at: string | null
          cancellation_result: Json | null
          checkout_snapshot: Json | null
          requested_at: string
          requested_by: string
          subscription_snapshot: Json
          user_id: string
        }
        Insert: {
          cancellation_recorded_at?: string | null
          cancellation_result?: Json | null
          checkout_snapshot?: Json | null
          requested_at?: string
          requested_by: string
          subscription_snapshot: Json
          user_id: string
        }
        Update: {
          cancellation_recorded_at?: string | null
          cancellation_result?: Json | null
          checkout_snapshot?: Json | null
          requested_at?: string
          requested_by?: string
          subscription_snapshot?: Json
          user_id?: string
        }
        Relationships: []
      }
      billing_checkout_state: {
        Row: {
          attempt_created_at: string
          attempt_id: string
          customer_id: string | null
          lease_token: string | null
          lease_until: string | null
          plan_key: string
          price_id: string
          promotion_id: string | null
          session_id: string | null
          user_id: string
        }
        Insert: {
          attempt_created_at?: string
          attempt_id?: string
          customer_id?: string | null
          lease_token?: string | null
          lease_until?: string | null
          plan_key: string
          price_id: string
          promotion_id?: string | null
          session_id?: string | null
          user_id: string
        }
        Update: {
          attempt_created_at?: string
          attempt_id?: string
          customer_id?: string | null
          lease_token?: string | null
          lease_until?: string | null
          plan_key?: string
          price_id?: string
          promotion_id?: string | null
          session_id?: string | null
          user_id?: string
        }
        Relationships: []
      }
      autopilot_cities: {
        Row: { attempts: number; city_id: string | null; error: string | null; name: string; population: number; problems: Json; state: string; terc: string; updated_at: string }
        Insert: { attempts?: number; city_id?: string | null; error?: string | null; name: string; population: number; problems?: Json; state?: string; terc: string; updated_at?: string }
        Update: { attempts?: number; city_id?: string | null; error?: string | null; name?: string; population?: number; problems?: Json; state?: string; terc?: string; updated_at?: string }
        Relationships: [
          { foreignKeyName: "autopilot_cities_city_id_fkey"; columns: ["city_id"]; isOneToOne: false; referencedRelation: "cities"; referencedColumns: ["id"] },
        ]
      }
      autopilot_settings: {
        Row: { enabled: boolean; id: boolean; refresh_verified: boolean }
        Insert: { enabled?: boolean; id?: boolean; refresh_verified?: boolean }
        Update: { enabled?: boolean; id?: boolean; refresh_verified?: boolean }
        Relationships: []
      }
      cities: {
        Row: {
          country_id: string
          created_at: string
          data_state: string
          id: string
          is_available: boolean
          name: string
        }
        Insert: {
          country_id: string
          created_at?: string
          data_state?: string
          id?: string
          is_available?: boolean
          name: string
        }
        Update: {
          country_id?: string
          created_at?: string
          data_state?: string
          id?: string
          is_available?: boolean
          name?: string
        }
        Relationships: [
          {
            foreignKeyName: "cities_country_id_fkey"
            columns: ["country_id"]
            isOneToOne: false
            referencedRelation: "countries"
            referencedColumns: ["id"]
          },
        ]
      }
      city_population_totals: {
        Row: {
          city_id: string
          population: number
          updated_at: string
        }
        Insert: {
          city_id: string
          population: number
          updated_at?: string
        }
        Update: {
          city_id?: string
          population?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "city_population_totals_city_id_fkey"
            columns: ["city_id"]
            isOneToOne: true
            referencedRelation: "cities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "city_population_totals_city_id_fkey"
            columns: ["city_id"]
            isOneToOne: true
            referencedRelation: "popular_cities_view"
            referencedColumns: ["city_id"]
          },
        ]
      }
      city_outlines: {
        Row: {
          city_id: string
          path: string
        }
        Insert: {
          city_id: string
          path: string
        }
        Update: {
          city_id?: string
          path?: string
        }
        Relationships: [
          {
            foreignKeyName: "city_outlines_city_id_fkey"
            columns: ["city_id"]
            isOneToOne: true
            referencedRelation: "cities"
            referencedColumns: ["id"]
          },
        ]
      }
      contact_request_limits: {
        Row: {
          created_at: string
          email_hash: string
          id: number
          user_id: string | null
        }
        Insert: {
          created_at?: string
          email_hash: string
          id?: never
          user_id?: string | null
        }
        Update: {
          created_at?: string
          email_hash?: string
          id?: never
          user_id?: string | null
        }
        Relationships: []
      }
      contacts_messages: {
        Row: {
          browser_info: string | null
          consent_accepted: boolean | null
          created_at: string
          email: string
          id: string
          message: string
          name: string | null
          page_url: string | null
          screen_size: string | null
          screenshot_url: string | null
          status: string | null
          type: string | null
          user_id: string | null
        }
        Insert: {
          browser_info?: string | null
          consent_accepted?: boolean | null
          created_at?: string
          email: string
          id?: string
          message: string
          name?: string | null
          page_url?: string | null
          screen_size?: string | null
          screenshot_url?: string | null
          status?: string | null
          type?: string | null
          user_id?: string | null
        }
        Update: {
          browser_info?: string | null
          consent_accepted?: boolean | null
          created_at?: string
          email?: string
          id?: string
          message?: string
          name?: string | null
          page_url?: string | null
          screen_size?: string | null
          screenshot_url?: string | null
          status?: string | null
          type?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      countries: {
        Row: {
          created_at: string
          id: string
          is_available: boolean
          name: string
        }
        Insert: {
          created_at?: string
          id?: string
          is_available?: boolean
          name: string
        }
        Update: {
          created_at?: string
          id?: string
          is_available?: boolean
          name?: string
        }
        Relationships: []
      }
      deleted_billing_subscriptions: {
        Row: {
          latest_record: Json | null
          subscription_id: string
          updated_at: string
          user_id: string
        }
        Insert: {
          latest_record?: Json | null
          subscription_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          latest_record?: Json | null
          subscription_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      district_comments: {
        Row: {
          content: string
          created_at: string | null
          district_id: string
          id: string
          is_hidden: boolean | null
          rating: number
          updated_at: string | null
          user_id: string
        }
        Insert: {
          content: string
          created_at?: string | null
          district_id: string
          id?: string
          is_hidden?: boolean | null
          rating?: number
          updated_at?: string | null
          user_id: string
        }
        Update: {
          content?: string
          created_at?: string | null
          district_id?: string
          id?: string
          is_hidden?: boolean | null
          rating?: number
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "district_comments_district_id_fkey"
            columns: ["district_id"]
            isOneToOne: false
            referencedRelation: "districts"
            referencedColumns: ["id"]
          },
        ]
      }
      district_filter_data: {
        Row: {
          air_quality: string | null
          average_park_size_sqm: number | null
          average_property_price: number | null
          average_rent_price: number | null
          average_salary: number | null
          average_sale_price_sqm: number | null
          banks_atms_count: number | null
          beauty_salons_count: number | null
          bike_lanes_km: number | null
          bike_rental_stations_count: number | null
          bus_stops_count: number | null
          cafes_restaurants_count: number | null
          cctv_count: number | null
          churches_count: number | null
          cinemas_count: number | null
          city_population: number | null
          clinics_count: number | null
          commerce_rating: number | null
          coworking_spaces_count: number | null
          created_at: string
          crime_level: number | null
          culture_leisure_rating: number | null
          data_source: string | null
          data_updated_at: string | null
          district_area_sqm: number | null
          district_id: string
          economics_rating: number | null
          education_rating: number | null
          ev_charging_stations_count: number | null
          green_spaces_percent: number | null
          grocery_stores_count: number | null
          gyms_count: number | null
          has_electricity: boolean | null
          has_gas_supply: boolean | null
          has_heating: boolean | null
          has_waste_removal: boolean | null
          has_water_supply: boolean | null
          hospitals_count: number | null
          id: string
          is_active: boolean
          kindergartens_count: number | null
          last_updated: string
          libraries_count: number | null
          markets_count: number | null
          medicine_rating: number | null
          metro_stations_count: number | null
          museums_count: number | null
          outdoor_gyms_count: number | null
          official_area_sqm: number | null
          parcel_lockers_count: number | null
          parking_spots_count: number | null
          parks_count: number | null
          pet_store: number | null
          pet_stores_count: number | null
          pharmacies_count: number | null
          playgrounds_count: number | null
          police_stations_count: number | null
          population: number | null
          population_density: number | null
          post_offices_count: number | null
          rating_details: Json | null
          registered_population: number | null
          residential_area_sqm: number | null
          safety_rating: number | null
          schools_count: number | null
          security_rating: number | null
          shopping_malls_count: number | null
          social_rating: number | null
          sports_facilities_count: number | null
          sports_rating: number | null
          street_lighting_rating: number | null
          swimming_pools_count: number | null
          theaters_count: number | null
          tram_stops_count: number | null
          transport_average_distance_m: number | null
          transport_frequency: string | null
          transport_rating: number | null
          unemployment_rate: number | null
          universities_count: number | null
          utilities_cost_per_sqm: number | null
          utilities_quality_rating: number | null
          vet_clinics_count: number | null
        }
        Insert: {
          air_quality?: string | null
          average_park_size_sqm?: number | null
          average_property_price?: number | null
          average_rent_price?: number | null
          average_salary?: number | null
          average_sale_price_sqm?: number | null
          banks_atms_count?: number | null
          beauty_salons_count?: number | null
          bike_lanes_km?: number | null
          bike_rental_stations_count?: number | null
          bus_stops_count?: number | null
          cafes_restaurants_count?: number | null
          cctv_count?: number | null
          churches_count?: number | null
          cinemas_count?: number | null
          city_population?: number | null
          clinics_count?: number | null
          commerce_rating?: number | null
          coworking_spaces_count?: number | null
          created_at?: string
          crime_level?: number | null
          culture_leisure_rating?: number | null
          data_source?: string | null
          data_updated_at?: string | null
          district_area_sqm?: number | null
          district_id: string
          economics_rating?: number | null
          education_rating?: number | null
          ev_charging_stations_count?: number | null
          green_spaces_percent?: number | null
          grocery_stores_count?: number | null
          gyms_count?: number | null
          has_electricity?: boolean | null
          has_gas_supply?: boolean | null
          has_heating?: boolean | null
          has_waste_removal?: boolean | null
          has_water_supply?: boolean | null
          hospitals_count?: number | null
          id?: string
          is_active?: boolean
          kindergartens_count?: number | null
          last_updated?: string
          libraries_count?: number | null
          markets_count?: number | null
          medicine_rating?: number | null
          metro_stations_count?: number | null
          museums_count?: number | null
          outdoor_gyms_count?: number | null
          official_area_sqm?: number | null
          parcel_lockers_count?: number | null
          parking_spots_count?: number | null
          parks_count?: number | null
          pet_store?: number | null
          pet_stores_count?: number | null
          pharmacies_count?: number | null
          playgrounds_count?: number | null
          police_stations_count?: number | null
          population?: number | null
          population_density?: number | null
          post_offices_count?: number | null
          rating_details?: Json | null
          registered_population?: number | null
          residential_area_sqm?: number | null
          safety_rating?: number | null
          schools_count?: number | null
          security_rating?: number | null
          shopping_malls_count?: number | null
          social_rating?: number | null
          sports_facilities_count?: number | null
          sports_rating?: number | null
          street_lighting_rating?: number | null
          swimming_pools_count?: number | null
          theaters_count?: number | null
          tram_stops_count?: number | null
          transport_average_distance_m?: number | null
          transport_frequency?: string | null
          transport_rating?: number | null
          unemployment_rate?: number | null
          universities_count?: number | null
          utilities_cost_per_sqm?: number | null
          utilities_quality_rating?: number | null
          vet_clinics_count?: number | null
        }
        Update: {
          air_quality?: string | null
          average_park_size_sqm?: number | null
          average_property_price?: number | null
          average_rent_price?: number | null
          average_salary?: number | null
          average_sale_price_sqm?: number | null
          banks_atms_count?: number | null
          beauty_salons_count?: number | null
          bike_lanes_km?: number | null
          bike_rental_stations_count?: number | null
          bus_stops_count?: number | null
          cafes_restaurants_count?: number | null
          cctv_count?: number | null
          churches_count?: number | null
          cinemas_count?: number | null
          city_population?: number | null
          clinics_count?: number | null
          commerce_rating?: number | null
          coworking_spaces_count?: number | null
          created_at?: string
          crime_level?: number | null
          culture_leisure_rating?: number | null
          data_source?: string | null
          data_updated_at?: string | null
          district_area_sqm?: number | null
          district_id?: string
          economics_rating?: number | null
          education_rating?: number | null
          ev_charging_stations_count?: number | null
          green_spaces_percent?: number | null
          grocery_stores_count?: number | null
          gyms_count?: number | null
          has_electricity?: boolean | null
          has_gas_supply?: boolean | null
          has_heating?: boolean | null
          has_waste_removal?: boolean | null
          has_water_supply?: boolean | null
          hospitals_count?: number | null
          id?: string
          is_active?: boolean
          kindergartens_count?: number | null
          last_updated?: string
          libraries_count?: number | null
          markets_count?: number | null
          medicine_rating?: number | null
          metro_stations_count?: number | null
          museums_count?: number | null
          outdoor_gyms_count?: number | null
          official_area_sqm?: number | null
          parcel_lockers_count?: number | null
          parking_spots_count?: number | null
          parks_count?: number | null
          pet_store?: number | null
          pet_stores_count?: number | null
          pharmacies_count?: number | null
          playgrounds_count?: number | null
          police_stations_count?: number | null
          population?: number | null
          population_density?: number | null
          post_offices_count?: number | null
          rating_details?: Json | null
          registered_population?: number | null
          residential_area_sqm?: number | null
          safety_rating?: number | null
          schools_count?: number | null
          security_rating?: number | null
          shopping_malls_count?: number | null
          social_rating?: number | null
          sports_facilities_count?: number | null
          sports_rating?: number | null
          street_lighting_rating?: number | null
          swimming_pools_count?: number | null
          theaters_count?: number | null
          tram_stops_count?: number | null
          transport_average_distance_m?: number | null
          transport_frequency?: string | null
          transport_rating?: number | null
          unemployment_rate?: number | null
          universities_count?: number | null
          utilities_cost_per_sqm?: number | null
          utilities_quality_rating?: number | null
          vet_clinics_count?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "district_filter_data_district_id_fkey"
            columns: ["district_id"]
            isOneToOne: true
            referencedRelation: "districts"
            referencedColumns: ["id"]
          },
        ]
      }
      district_geo_data: {
        Row: {
          created_at: string
          district_id: string
          geojson: Json | null
          id: string
          poi_data: Json | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          district_id: string
          geojson?: Json | null
          id?: string
          poi_data?: Json | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          district_id?: string
          geojson?: Json | null
          id?: string
          poi_data?: Json | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "district_geo_data_district_id_fkey"
            columns: ["district_id"]
            isOneToOne: true
            referencedRelation: "districts"
            referencedColumns: ["id"]
          },
        ]
      }
      district_photo_candidates: {
        Row: { author: string; created_at: string; district_id: string; license: string; license_url: string | null; path: string | null; source_url: string; state: string; title: string }
        Insert: { author: string; created_at?: string; district_id: string; license: string; license_url?: string | null; path?: string | null; source_url: string; state?: string; title: string }
        Update: { author?: string; created_at?: string; district_id?: string; license?: string; license_url?: string | null; path?: string | null; source_url?: string; state?: string; title?: string }
        Relationships: [
          { foreignKeyName: "district_photo_candidates_district_id_fkey"; columns: ["district_id"]; isOneToOne: true; referencedRelation: "districts"; referencedColumns: ["id"] },
        ]
      }
      district_photos: {
        Row: {
          author: string | null
          created_at: string
          description: string | null
          district_id: string
          id: string
          is_main: boolean
          license: string | null
          license_url: string | null
          photo_url: string
          source_url: string | null
          updated_at: string
        }
        Insert: {
          author?: string | null
          created_at?: string
          description?: string | null
          district_id: string
          id?: string
          is_main?: boolean
          license?: string | null
          license_url?: string | null
          photo_url: string
          source_url?: string | null
          updated_at?: string
        }
        Update: {
          author?: string | null
          created_at?: string
          description?: string | null
          district_id?: string
          id?: string
          is_main?: boolean
          license?: string | null
          license_url?: string | null
          photo_url?: string
          source_url?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "district_photos_district_id_fkey"
            columns: ["district_id"]
            isOneToOne: true
            referencedRelation: "districts"
            referencedColumns: ["id"]
          },
        ]
      }
      districts: {
        Row: {
          city_id: string
          created_at: string
          id: string
          is_available: boolean
          name: string
          updated_at: string
        }
        Insert: {
          city_id: string
          created_at?: string
          id?: string
          is_available?: boolean
          name: string
          updated_at?: string
        }
        Update: {
          city_id?: string
          created_at?: string
          id?: string
          is_available?: boolean
          name?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "districts_city_id_fkey"
            columns: ["city_id"]
            isOneToOne: false
            referencedRelation: "cities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "districts_city_id_fkey"
            columns: ["city_id"]
            isOneToOne: false
            referencedRelation: "popular_cities_view"
            referencedColumns: ["city_id"]
          },
        ]
      }
      early_access_signups: {
        Row: {
          consent_at: string
          created_at: string
          email: string
          id: string
          language: string
          note: string | null
          plan: string | null
          user_id: string | null
        }
        Insert: {
          consent_at?: string
          created_at?: string
          email: string
          id?: string
          language?: string
          note?: string | null
          plan?: string | null
          user_id?: string | null
        }
        Update: {
          consent_at?: string
          created_at?: string
          email?: string
          id?: string
          language?: string
          note?: string | null
          plan?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      favorite_districts: {
        Row: {
          created_at: string
          district_id: string
          id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          district_id: string
          id?: string
          user_id: string
        }
        Update: {
          created_at?: string
          district_id?: string
          id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "favorite_districts_district_id_fkey"
            columns: ["district_id"]
            isOneToOne: false
            referencedRelation: "districts"
            referencedColumns: ["id"]
          },
        ]
      }
      feedback_deletion_jobs: {
        Row: {
          created_at: string
          last_attempt_at: string | null
          message_id: string
          screenshot_url: string
        }
        Insert: {
          created_at?: string
          last_attempt_at?: string | null
          message_id: string
          screenshot_url: string
        }
        Update: {
          created_at?: string
          last_attempt_at?: string | null
          message_id?: string
          screenshot_url?: string
        }
        Relationships: []
      }
      field_groups: {
        Row: {
          bg_color: string | null
          icon: string | null
          id: string
          label_key: string
          sort_order: number | null
        }
        Insert: {
          bg_color?: string | null
          icon?: string | null
          id: string
          label_key: string
          sort_order?: number | null
        }
        Update: {
          bg_color?: string | null
          icon?: string | null
          id?: string
          label_key?: string
          sort_order?: number | null
        }
        Relationships: []
      }
      fields_config: {
        Row: {
          admin_label: string
          created_at: string | null
          data_type: string
          field_code: string
          icon: string | null
          id: string
          is_active: boolean | null
          is_premium: boolean | null
          is_realtor_only: boolean | null
          is_visible_form: boolean | null
          is_visible_table: boolean | null
          labels: Json
          osm_key: string | null
          osm_value: string | null
          parser_config: Json | null
          sort_order: number | null
          source_type: string
          ui_component: string | null
          ui_group: string
        }
        Insert: {
          admin_label: string
          created_at?: string | null
          data_type: string
          field_code: string
          icon?: string | null
          id?: string
          is_active?: boolean | null
          is_premium?: boolean | null
          is_realtor_only?: boolean | null
          is_visible_form?: boolean | null
          is_visible_table?: boolean | null
          labels?: Json
          osm_key?: string | null
          osm_value?: string | null
          parser_config?: Json | null
          sort_order?: number | null
          source_type: string
          ui_component?: string | null
          ui_group: string
        }
        Update: {
          admin_label?: string
          created_at?: string | null
          data_type?: string
          field_code?: string
          icon?: string | null
          id?: string
          is_active?: boolean | null
          is_premium?: boolean | null
          is_realtor_only?: boolean | null
          is_visible_form?: boolean | null
          is_visible_table?: boolean | null
          labels?: Json
          osm_key?: string | null
          osm_value?: string | null
          parser_config?: Json | null
          sort_order?: number | null
          source_type?: string
          ui_component?: string | null
          ui_group?: string
        }
        Relationships: []
      }
      global_notifications: {
        Row: {
          created_at: string | null
          created_by: string | null
          id: string
          is_active: boolean | null
          message: string
          type: string | null
        }
        Insert: {
          created_at?: string | null
          created_by?: string | null
          id?: string
          is_active?: boolean | null
          message: string
          type?: string | null
        }
        Update: {
          created_at?: string | null
          created_by?: string | null
          id?: string
          is_active?: boolean | null
          message?: string
          type?: string | null
        }
        Relationships: []
      }
      manual_gift_operations: {
        Row: {
          action: string
          actor_id: string
          created_at: string
          days: number | null
          plan: string | null
          request_id: string
          result: Json
          target_id: string
        }
        Insert: {
          action: string
          actor_id: string
          created_at?: string
          days?: number | null
          plan?: string | null
          request_id: string
          result: Json
          target_id: string
        }
        Update: {
          action?: string
          actor_id?: string
          created_at?: string
          days?: number | null
          plan?: string | null
          request_id?: string
          result?: Json
          target_id?: string
        }
        Relationships: []
      }
      parser_jobs: {
        Row: {
          city_name: string
          completed_at: string | null
          config: Json | null
          created_at: string | null
          error_message: string | null
          id: string
          lease_token: string | null
          lease_until: string | null
          logs: Json | null
          progress: number | null
          results: Json | null
          started_at: string | null
          status: string
        }
        Insert: {
          city_name: string
          completed_at?: string | null
          config?: Json | null
          created_at?: string | null
          error_message?: string | null
          id?: string
          lease_token?: string | null
          lease_until?: string | null
          logs?: Json | null
          progress?: number | null
          results?: Json | null
          started_at?: string | null
          status?: string
        }
        Update: {
          city_name?: string
          completed_at?: string | null
          config?: Json | null
          created_at?: string | null
          error_message?: string | null
          id?: string
          lease_token?: string | null
          lease_until?: string | null
          logs?: Json | null
          progress?: number | null
          results?: Json | null
          started_at?: string | null
          status?: string
        }
        Relationships: []
      }
      scraper_rules: {
        Row: {
          country_code: string
          created_at: string | null
          id: string
          is_active: boolean | null
          item_selector: string
          max_price: number | null
          max_sqm: number | null
          min_price: number | null
          min_sqm: number | null
          platform: string
          price_regex: string
          sqm_regex: string | null
          type: string
        }
        Insert: {
          country_code: string
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          item_selector: string
          max_price?: number | null
          max_sqm?: number | null
          min_price?: number | null
          min_sqm?: number | null
          platform: string
          price_regex: string
          sqm_regex?: string | null
          type: string
        }
        Update: {
          country_code?: string
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          item_selector?: string
          max_price?: number | null
          max_sqm?: number | null
          min_price?: number | null
          min_sqm?: number | null
          platform?: string
          price_regex?: string
          sqm_regex?: string | null
          type?: string
        }
        Relationships: []
      }
      stripe_subscription_locks: {
        Row: {
          lease_token: string | null
          lease_until: string | null
          subscription_id: string
        }
        Insert: {
          lease_token?: string | null
          lease_until?: string | null
          subscription_id: string
        }
        Update: {
          lease_token?: string | null
          lease_until?: string | null
          subscription_id?: string
        }
        Relationships: []
      }
      stripe_webhook_receipts: {
        Row: {
          event_id: string
          event_type: string
          processed_at: string
          subscription_id: string
        }
        Insert: {
          event_id: string
          event_type: string
          processed_at?: string
          subscription_id: string
        }
        Update: {
          event_id?: string
          event_type?: string
          processed_at?: string
          subscription_id?: string
        }
        Relationships: []
      }
      translations: {
        Row: {
          en: string | null
          pl: string | null
          translation_key: string
          uk: string | null
          updated_at: string | null
        }
        Insert: {
          en?: string | null
          pl?: string | null
          translation_key: string
          uk?: string | null
          updated_at?: string | null
        }
        Update: {
          en?: string | null
          pl?: string | null
          translation_key?: string
          uk?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      user_activity_logs: {
        Row: {
          activity_date: string | null
          comparisons_count: number | null
          id: string
          searches_count: number | null
          user_id: string | null
        }
        Insert: {
          activity_date?: string | null
          comparisons_count?: number | null
          id?: string
          searches_count?: number | null
          user_id?: string | null
        }
        Update: {
          activity_date?: string | null
          comparisons_count?: number | null
          id?: string
          searches_count?: number | null
          user_id?: string | null
        }
        Relationships: []
      }
      user_comparison_history: {
        Row: {
          created_at: string | null
          districts_data: Json
          id: string
          user_id: string
        }
        Insert: {
          created_at?: string | null
          districts_data: Json
          id?: string
          user_id: string
        }
        Update: {
          created_at?: string | null
          districts_data?: Json
          id?: string
          user_id?: string
        }
        Relationships: []
      }
      user_district_visits: {
        Row: {
          district_data: Json | null
          district_id: string | null
          id: string
          last_visited_at: string | null
          user_id: string | null
          visit_count: number | null
        }
        Insert: {
          district_data?: Json | null
          district_id?: string | null
          id?: string
          last_visited_at?: string | null
          user_id?: string | null
          visit_count?: number | null
        }
        Update: {
          district_data?: Json | null
          district_id?: string | null
          id?: string
          last_visited_at?: string | null
          user_id?: string | null
          visit_count?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "user_district_visits_district_id_fkey"
            columns: ["district_id"]
            isOneToOne: false
            referencedRelation: "districts"
            referencedColumns: ["id"]
          },
        ]
      }
      user_stats: {
        Row: {
          comparison_count: number | null
          created_at: string | null
          favorite_district: Json | null
          id: string
          is_terms_accepted: boolean | null
          last_active: string | null
          saved_districts_count: number | null
          terms_accepted_at: string | null
          terms_version: string | null
          total_time_seconds: number | null
          updated_at: string | null
          user_id: string
          viewed_districts_count: number | null
        }
        Insert: {
          comparison_count?: number | null
          created_at?: string | null
          favorite_district?: Json | null
          id?: string
          is_terms_accepted?: boolean | null
          last_active?: string | null
          saved_districts_count?: number | null
          terms_accepted_at?: string | null
          terms_version?: string | null
          total_time_seconds?: number | null
          updated_at?: string | null
          user_id: string
          viewed_districts_count?: number | null
        }
        Update: {
          comparison_count?: number | null
          created_at?: string | null
          favorite_district?: Json | null
          id?: string
          is_terms_accepted?: boolean | null
          last_active?: string | null
          saved_districts_count?: number | null
          terms_accepted_at?: string | null
          terms_version?: string | null
          total_time_seconds?: number | null
          updated_at?: string | null
          user_id?: string
          viewed_districts_count?: number | null
        }
        Relationships: []
      }
      user_subscriptions: {
        Row: {
          amount: number | null
          cancel_at: string | null
          cancelled_at: string | null
          created_at: string | null
          ends_at: string | null
          id: string
          payment_id: string | null
          plan_name: string
          starts_at: string | null
          status: string
          user_id: string | null
        }
        Insert: {
          amount?: number | null
          cancel_at?: string | null
          cancelled_at?: string | null
          created_at?: string | null
          ends_at?: string | null
          id?: string
          payment_id?: string | null
          plan_name: string
          starts_at?: string | null
          status: string
          user_id?: string | null
        }
        Update: {
          amount?: number | null
          cancel_at?: string | null
          cancelled_at?: string | null
          created_at?: string | null
          ends_at?: string | null
          id?: string
          payment_id?: string | null
          plan_name?: string
          starts_at?: string | null
          status?: string
          user_id?: string | null
        }
        Relationships: []
      }
      user_time_receipts: {
        Row: {
          last_recorded_at: string
          user_id: string
        }
        Insert: {
          last_recorded_at: string
          user_id: string
        }
        Update: {
          last_recorded_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_tracked_districts: {
        Row: {
          city: string
          country: string
          created_at: string | null
          district: string
          district_id: string | null
          id: string
          user_id: string
        }
        Insert: {
          city: string
          country: string
          created_at?: string | null
          district: string
          district_id?: string | null
          id?: string
          user_id?: string
        }
        Update: {
          city?: string
          country?: string
          created_at?: string | null
          district?: string
          district_id?: string | null
          id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_tracked_districts_district_id_fkey"
            columns: ["district_id"]
            isOneToOne: false
            referencedRelation: "districts"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      popular_cities_view: {
        Row: {
          city_id: string | null
          city_name: string | null
          country_name: string | null
          districts_count: number | null
          is_available: boolean | null
          outline: string | null
          total_visits: number | null
        }
        Relationships: []
      }
    }
    Functions: {
      set_autopilot_enabled: { Args: { p_actor: string; p_enabled: boolean }; Returns: undefined }
      decide_district_photos: { Args: { p_actor: string; p_approve: boolean; p_districts: string[] }; Returns: string[] }
      verify_city: { Args: { p_actor: string; p_city: string }; Returns: undefined }
      abandon_billing_account_deletion: {
        Args: { p_actor: string; p_target: string }
        Returns: boolean
      }
      accept_terms: { Args: { p_version: string }; Returns: undefined }
      add_dynamic_column: {
        Args: { col_name: string; col_type: string }
        Returns: undefined
      }
      admin_geography_action: {
        Args: { p_action: string; p_actor: string; p_payload: Json }
        Returns: Json
      }
      admin_terminate_user_sessions: {
        Args: { p_actor: string; p_target: string }
        Returns: undefined
      }
      append_parser_logs: {
        Args: { p_entries: Json; p_id: string; p_token: string }
        Returns: undefined
      }
      begin_billing_account_deletion: {
        Args: { p_actor: string; p_target: string }
        Returns: Json
      }
      billing_deletion_ready: { Args: { p_target: string }; Returns: boolean }
      billing_subscription_owner: {
        Args: { p_subscription_id: string }
        Returns: string
      }
      can_upload_district_photo: {
        Args: { object_name: string }
        Returns: boolean
      }
      claim_activity_event: {
        Args: { event_kind: string; event_signature: string }
        Returns: boolean
      }
      claim_ai_request: {
        Args: {
          p_daily_limit: number
          p_hourly_limit: number
          p_user_id: string
        }
        Returns: boolean
      }
      claim_billing_checkout: {
        Args: {
          p_plan: string
          p_price: string
          p_promotion?: string
          p_user_id: string
        }
        Returns: Json
      }
      claim_billing_checkout_unfrozen: {
        Args: {
          p_plan: string
          p_price: string
          p_promotion?: string
          p_user_id: string
        }
        Returns: Json
      }
      claim_contact_request: {
        Args: { p_email: string; p_user: string }
        Returns: boolean
      }
      claim_parser_job: { Args: { p_config: Json }; Returns: Json }
      claim_stripe_webhook: {
        Args: { p_event_id: string; p_subscription_id: string }
        Returns: Json
      }
      complete_promo_operation: {
        Args: { p_actor: string; p_key: string; p_result: Json }
        Returns: undefined
      }
      delete_feedback_message: {
        Args: { p_actor: string; p_message: string }
        Returns: Json
      }
      finish_feedback_deletion: {
        Args: { p_actor: string; p_message: string }
        Returns: undefined
      }
      finish_stripe_webhook: {
        Args: {
          p_event_id: string
          p_event_type: string
          p_record: Json
          p_subscription_id: string
          p_token: string
        }
        Returns: undefined
      }
      finish_stripe_webhook_live_user: {
        Args: {
          p_event_id: string
          p_event_type: string
          p_record: Json
          p_subscription_id: string
          p_token: string
        }
        Returns: undefined
      }
      force_logout_user: {
        Args: { target_user_id: string }
        Returns: undefined
      }
      forget_account_data: { Args: { p_target: string }; Returns: undefined }
      get_district_comments_with_users: {
        Args: { p_district_id: string }
        Returns: {
          avatar_url: string
          content: string
          created_at: string
          district_id: string
          full_name: string
          id: string
          is_hidden: boolean
          rating: number
          user_id: string
        }[]
      }
      get_popular_district_ids: {
        Args: { city_name: string; country_name: string }
        Returns: {
          id: string
        }[]
      }
      get_popular_districts_stats: {
        Args: never
        Returns: {
          city: string
          count: number
          country: string
          name: string
        }[]
      }
      get_weekly_activity_stats: {
        Args: { uid: string }
        Returns: {
          comparisons: number
          date: string
          searches: number
        }[]
      }
      increment_user_time: { Args: { seconds_add: number }; Returns: undefined }
      manage_manual_gift:
        | {
            Args: {
              p_action: string
              p_actor: string
              p_days?: number
              p_plan?: string
              p_target: string
            }
            Returns: Json
          }
        | {
            Args: {
              p_action: string
              p_actor: string
              p_days: number
              p_plan: string
              p_request_id: string
              p_target: string
            }
            Returns: Json
          }
      join_early_access: {
        Args: { p_email: string; p_language: string; p_note: string; p_plan: string; p_user: string }
        Returns: boolean
      }
      pending_promo_operations: {
        Args: { p_actor: string }
        Returns: {
          action: string
          actor_id: string
          completed_at: string | null
          created_at: string
          last_checked_at: string | null
          operation_key: string
          payload: Json
          result: Json | null
        }[]
        SetofOptions: {
          from: "*"
          to: "admin_promo_operations"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      prepare_admin_user_deletion: {
        Args: { p_actor: string; p_target: string }
        Returns: boolean
      }
      prepare_promo_operation: {
        Args: {
          p_action: string
          p_actor: string
          p_key: string
          p_payload: Json
        }
        Returns: Json
      }
      reconcile_city_population: {
        Args: { p_city: string }
        Returns: undefined
      }
      record_billing_account_cancellation: {
        Args: { p_actor: string; p_result: Json; p_target: string }
        Returns: boolean
      }
      register_comparison_event: {
        Args: { districts_payload: Json }
        Returns: undefined
      }
      release_billing_checkout: {
        Args: { p_token: string; p_user_id: string }
        Returns: undefined
      }
      release_stripe_webhook: {
        Args: { p_subscription_id: string; p_token: string }
        Returns: undefined
      }
      save_billing_checkout: {
        Args: {
          p_customer?: string
          p_reset_plan?: string
          p_reset_price?: string
          p_reset_promotion?: string
          p_session?: string
          p_token: string
          p_user_id: string
        }
        Returns: Json
      }
      save_district_bundle: {
        Args: { p_actor: string; p_rows: Json }
        Returns: undefined
      }
      save_global_notification: {
        Args: { p_action: string; p_actor: string; p_payload: Json }
        Returns: string
      }
      set_admin_role: {
        Args: { p_actor: string; p_role: string; p_target: string }
        Returns: undefined
      }
      purge_expired_data: { Args: never; Returns: undefined }
      set_ai_enabled: {
        Args: { p_actor: string; p_enabled: boolean }
        Returns: undefined
      }
      show_limit: { Args: never; Returns: number }
      show_trgm: { Args: { "": string }; Returns: string[] }
      track_district_visit: {
        Args: { district_data: Json }
        Returns: undefined
      }
      update_parser_job: {
        Args: { p_config: Json; p_id: string; p_token: string }
        Returns: undefined
      }
      update_user_time: { Args: { seconds: number }; Returns: undefined }
      write_district_record: {
        Args: { p_data: Json; p_table: string }
        Returns: undefined
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
