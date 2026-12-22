import { createContext } from 'react';
import type { useParserTab } from '../hooks/useParserTab';

export type ParserContextType = ReturnType<typeof useParserTab>;

export const ParserContext = createContext<ParserContextType | null>(null);
