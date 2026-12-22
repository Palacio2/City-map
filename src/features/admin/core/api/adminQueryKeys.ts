export const adminQueryKeys = {
    adminProfile: ['adminProfile'] as const,

    // Config & Translations
    translations: ['dbTranslations'] as const,
    publicConfigGroups: ['fieldGroups'] as const,
    publicConfigFields: ['fieldsConfig'] as const,

    // Logs
    auditLogs: (date: string) => ['auditLogs', date] as const,
    aiLogs: ['aiLogs'] as const,

    // Feedback
    feedbackMessages: ['feedbackMessages'] as const,
    comments: ['allComments'] as const,

    // Users
    users: ['adminUsersList'] as const,

    notifications: ['notifications'] as const,
};
