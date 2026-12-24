export const adminQueryKeys = {
    adminProfile: ['adminProfile'] as const,

    // Config & Translations
    translations: ['dbTranslations'] as const,
    publicConfigGroups: ['fieldGroups'] as const,
    publicConfigFields: ['fieldsConfig'] as const,

    // Logs
    /** `date` is a day in the browser's time zone, or an empty string for all days. */
    auditLogs: (date: string) => ['auditLogs', date] as const,
    aiLogs: ['aiLogs'] as const,

    // Feedback
    feedbackMessages: ['feedbackMessages'] as const,
    comments: ['allComments'] as const,

    // Users
    users: ['adminUsersList'] as const,

    notifications: ['notifications'] as const,
};
