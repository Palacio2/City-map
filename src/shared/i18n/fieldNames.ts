import { LANGUAGES } from '@shared/languages';
import type { DynamicDistrictConfig } from '@/shared/config/districtFields';
import i18n from './i18n';

let known: DynamicDistrictConfig = {};

/** A language gets the names only after its file: i18next does not download a file for a language that already has texts. */
function addNames() {
  const fields = Object.values(known).flatMap(category => category.fields);
  for (const language of LANGUAGES) {
    if (!i18n.hasResourceBundle(language, 'db')) continue;
    const names = Object.fromEntries(fields.flatMap(({ key, labels }) => labels?.[language] ? [[`common.fields.${key}`, labels[language]]] : []));
    i18n.addResourceBundle(language, 'db', names, true, true);
  }
}

// Registered before any component subscribes, so the page is drawn with the names already in place.
i18n.on('languageChanged', addNames);

/** Puts the field names from the admin panel among the site texts, where every card, filter and table looks for them. */
export function applyFieldNames(config: DynamicDistrictConfig): DynamicDistrictConfig {
  known = config;
  addNames();
  return config;
}
