import { useContext } from 'react';
import { ParserContext } from './ParserContext';

export const useParserContext = () => {
    const context = useContext(ParserContext);
    if (!context) {
        throw new Error('useParserContext must be used within a ParserProvider');
    }
    return context;
};
