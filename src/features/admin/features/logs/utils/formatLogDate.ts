export const formatLogDate = (value: string | null | undefined, language: string): string =>
    value ? new Date(value).toLocaleString(language === 'uk' ? 'uk-UA' : language) : '-';
