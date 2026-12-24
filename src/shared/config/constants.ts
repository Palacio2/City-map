/** Every key this site keeps in the browser. Keys of an account's private data are cleared by accountStorage.ts. */
export const STORAGE_KEYS = {
  THEME: 'theme',
  COOKIE_CONSENT: 'cookie_consent',
  REMEMBER_ME: 'rememberMe',
  SESSION_ONLY: 'city-map:session-only',
  SESSION_EXPIRED: 'session_expired',
  RETURN_PATH: 'auth_return_path',
  RELOADED_AT: 'reloaded_at',
  ACCOUNT_OWNER: 'city-map:account-owner',
  FEEDBACK_HINT: 'feedback_hint_shown',
  STATS_SECTIONS: 'stats_page_sections_state',

  AI_PREFS: 'geo_analyzer_ai_prefs',
  COMPARISON_DISTRICTS: 'comparison_selected_districts',
  RODO_ACCEPTED: 'rodo_accepted',
  SELECTED_LOCATION: 'selectedLocation',
  RECENT_LOCATIONS: 'geo_analyzer_recent_locations',
  EXPORT_SETTINGS: 'geo_analyzer_export_settings',

  ADMIN_SESSION_ENDED: 'admin_session_ended',
  ADMIN_ACTIVE_TAB: 'admin_active_tab',
  ADMIN_CHART_DAYS: 'admin_dashboard_chart_days',
  PARSER_FILE: 'parser_file',
  PARSER_COUNTRY: 'parser_country',
  PARSER_CITY: 'parser_city',
  PARSER_REGION: 'parser_region',
  PARSER_SELECTED_DISTRICTS: 'parser_selected_districts',
} as const;

/** Beginnings of keys that also contain a record id. */
export const STORAGE_PREFIXES = {
  DISTRICT_DRAFT: 'draft_district_',
  GIFT_REQUEST: 'city-map:gift:',
  /** Last public answers of the server, see savedAnswer.ts. */
  SAVED_ANSWER: 'city-map:answer:',
} as const;
