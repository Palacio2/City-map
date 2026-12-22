import { useMemo, useState } from 'react';
import type { TranslationData } from '../types';

const PAGE_SIZE = 50;

/** Search and pagination over the loaded translations. */
export function useTranslationsList(translations: TranslationData[]) {
    const [searchQuery, setSearchQuery] = useState('');
    const [requestedPage, setPage] = useState(1);

    const filtered = useMemo(() => {
        if (!searchQuery.trim()) return translations;
        const lowerQuery = searchQuery.toLowerCase();
        return translations.filter(tr =>
            tr.translation_key.toLowerCase().includes(lowerQuery) ||
            tr.uk?.toLowerCase().includes(lowerQuery) ||
            tr.pl?.toLowerCase().includes(lowerQuery) ||
            tr.en?.toLowerCase().includes(lowerQuery)
        );
    }, [translations, searchQuery]);

    const totalPages = Math.ceil(filtered.length / PAGE_SIZE) || 1;
    // Deleting rows can remove the page that is open.
    const page = Math.min(requestedPage, totalPages);
    const pageItems = useMemo(() => filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE), [filtered, page]);

    const search = (query: string) => {
        setSearchQuery(query);
        setPage(1);
    };

    return { searchQuery, search, page, setPage, totalPages, pageItems, filteredCount: filtered.length };
}
