import { useCallback, useEffect, useRef, useState } from 'react';

const FEEDBACK_MS = 1800;

/** Copies an id and remembers it briefly, so that its row can confirm the copy. */
export function useCopiedId() {
    const [copiedId, setCopiedId] = useState<string | null>(null);
    const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

    useEffect(() => () => clearTimeout(timer.current), []);

    const copyId = useCallback(async (id: string) => {
        try {
            await navigator.clipboard.writeText(id);
        } catch (error) {
            console.error('Failed to copy user id:', error);
            return;
        }
        clearTimeout(timer.current);
        setCopiedId(id);
        timer.current = setTimeout(() => setCopiedId(null), FEEDBACK_MS);
    }, []);

    return { copiedId, copyId };
}
