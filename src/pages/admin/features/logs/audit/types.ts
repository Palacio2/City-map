export interface AuditData {
    value?: unknown[];
    plan?: string;
    days?: number;
    code?: string;
    percent_off?: number;
    role?: string;
    [key: string]: unknown;
}