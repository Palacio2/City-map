import { byLanguage, LANGUAGES } from '../shared/languages.ts';
import { resolveSupabaseKey } from '../shared/supabaseKeys.ts';

import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import dotenv from 'dotenv';
dotenv.config();

const supabase = createClient(process.env.VITE_SUPABASE_URL, resolveSupabaseKey(name => process.env[name], 'secret'));

async function pull() {
  console.log('⬇️ Завантаження перекладів з БД...');
  let allData = [];
  let from = 0;
  const limit = 1000;
  let hasMore = true;

  while (hasMore) {
    const { data, error } = await supabase.from('translations').select('*').order('translation_key').range(from, from + limit - 1);
    if (error) throw error;
    allData = [...allData, ...data];
    if (data.length < limit) hasMore = false;
    else from += limit;
  }

  const bundles = byLanguage(() => ({}));
  allData.forEach(item => {
    for (const language of LANGUAGES) if (item[language]) bundles[language][item.translation_key] = item[language];
  });

  if (!fs.existsSync('./public/locales')) fs.mkdirSync('./public/locales', { recursive: true });
  
  for (const language of LANGUAGES) fs.writeFileSync(`./public/locales/${language}.json`, JSON.stringify(bundles[language], null, 2));

  console.log('✅ Переклади збережено в public/locales');
}

pull();

