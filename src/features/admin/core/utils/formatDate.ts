type DateValue = string | Date | null | undefined;
const locale = (language: string) => language === 'uk' ? 'uk-UA' : language;

export const formatLogDate = (value: DateValue, language: string): string =>
    value ? new Date(value).toLocaleString(locale(language)) : '-';

export const formatDay = (value: DateValue, language: string): string =>
    value ? new Date(value).toLocaleDateString(locale(language)) : '-';

export const formatTime = (value: DateValue, language: string): string =>
    value ? new Date(value).toLocaleTimeString(locale(language), { hour: '2-digit', minute: '2-digit' }) : '';
