import { HIDDEN_FIELDS } from '../../../shared/siteConfig.ts';
import { byLanguage, type Language } from '../../../shared/languages.ts';
import { corsHeaders, json } from '../_shared/http.ts';
import { getPublicClient } from '../_shared/security.ts';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });

  let stage = 'client';
  try {
    const supabase = getPublicClient();
    stage = 'groups';
    const { data: groups, error: groupsError } = await supabase
      .from('field_groups')
      .select('*')
      .order('sort_order', { ascending: true });

    if (groupsError) throw groupsError;

    stage = 'fields';
    const { data: fields, error: fieldsError } = await supabase
      .from('fields_config')
      .select('*')
      .eq('is_active', true)
      .eq('is_visible_form', true)
      .order('sort_order', { ascending: true });

    if (fieldsError) throw fieldsError;

    stage = 'mapping';
    const dynamicCategories: Record<string, {
      key: string; labelKey: string; icon: string; ratingDbKey: string; isPremium: boolean;
      fields: { key: string; dbKey: string; type: string; icon: string | null; isPremiumField: boolean; isRealtorOnly: boolean; labels: Record<Language, string> }[];
    }> = {};

    groups.forEach(group => {
      const groupFields = fields.filter(f => f.ui_group === group.id && !HIDDEN_FIELDS.includes(f.field_code));
      if (groupFields.length === 0) return;

      let ratingDbKey = `${group.id}_rating`;
      if (group.id === 'utilities') ratingDbKey = 'utilities_quality_rating';
      if (group.id === 'security') ratingDbKey = 'safety_rating';

      dynamicCategories[group.id] = {
        key: group.id,
        labelKey: group.label_key, 
        icon: group.icon || '📌',
        ratingDbKey: ratingDbKey, 
        isPremium: false, 
        fields: groupFields.map(f => {

          let fieldType = 'text';
          if (f.data_type === 'boolean' || f.ui_component === 'checkbox') {
              fieldType = 'boolean';
          } else if (f.ui_component === 'input_number') {
              if (f.field_code.includes('price') || f.field_code.includes('cost') || f.field_code.includes('salary')) {
                  fieldType = 'price';
              } else if (f.field_code.endsWith('_count')) {
                  fieldType = 'boolean'; 
              } else {
                  fieldType = 'number';
              }
          }

          if (f.field_code === 'crime_level') fieldType = 'crimeLevel';

          const names = (f.labels ?? {}) as Partial<Record<Language, string>>;
          return {
            key: f.field_code, 
            dbKey: f.field_code, 
            type: fieldType,
            icon: f.icon,
            // Visitors never see a code: a missing name falls back to the one from the admin panel.
            labels: byLanguage(language => names[language] || names.uk || f.admin_label),
            isPremiumField: f.is_premium === true,
            isRealtorOnly: f.is_realtor_only === true,
          };
        })
      };
    });

    return json(dynamicCategories);

  } catch (error) {
    // Only a stage and allowlisted configuration name, never a credential or SQL detail.
    const configuration = error instanceof Error && /^(Invalid|Missing) SUPABASE_[A-Z_]+$/.test(error.message)
      ? error.message : 'unavailable';
    console.error('Filter configuration failed', { stage, configuration });
    return json({ error: 'Internal server error' }, 500);
  }
});
