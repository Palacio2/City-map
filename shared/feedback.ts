/** Order of work on a message. The database allows the same values (contacts_messages_status_check). */
export const FEEDBACK_STATUSES = ['new', 'in_progress', 'resolved'] as const;
export type FeedbackStatus = typeof FEEDBACK_STATUSES[number];
