import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { byLanguage, LANGUAGES, type Language } from '@shared/languages';
import { publicConfigApi } from '../api/publicConfigApi';
import { adminQueryKeys } from '../api/adminQueryKeys';

export const useDBTranslations = () => {
    const { i18n } = useTranslation();

    const { data: translations, isLoading } = useQuery({
        queryKey: adminQueryKeys.translations,
        queryFn: publicConfigApi.getAllTranslations,
        staleTime: 10 * 60 * 1000, // Кешуємо на 10 хвилин
        refetchOnWindowFocus: false
    });

    useEffect(() => {
        if (!translations || translations.length === 0) return;

        // Групуємо переклади в бандли, щоб не викликати addResource на кожен ключ
        const bundles = byLanguage((): Record<string, string> => ({}));

        (translations as ({ translation_key: string } & Partial<Record<Language, string>>)[]).forEach(row => {
            for (const language of LANGUAGES) {
                const text = row[language];
                if (text) bundles[language][row.translation_key] = text;
            }
        });

        // Додаємо ресурси оптом. Параметри: (lng, ns, resources, deep, overwrite)
        LANGUAGES.forEach(lang => {
            if (Object.keys(bundles[lang]).length > 0) {
                i18n.addResourceBundle(lang, 'db', bundles[lang], true, true);
            }
        });

    }, [translations, i18n]);

    // Повертаємо стан, щоб App.jsx міг показати Loader поки переклади їдуть з БД
    return { 
        isLoaded: !!translations && !isLoading,
        isLoading 
    };
};
