import type { ReactNode } from 'react';
import { useParserTab } from '../hooks/useParserTab';
import { ParserContext } from './ParserContext';

export function ParserProvider({ children }: { children: ReactNode }) {
    return <ParserContext.Provider value={useParserTab()}>{children}</ParserContext.Provider>;
}
