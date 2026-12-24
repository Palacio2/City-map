export interface RawFieldItem {
    id: string;
    field_code: string;
    admin_label: string;
    data_type?: string;
    ui_component?: string;
    icon?: string;
    source_type?: string;
    osm_key?: string;
    osm_value?: string;
    parser_config?: Record<string, unknown>;
    is_visible_form?: boolean;
    is_visible_table?: boolean;
    ui_group?: string;
    sort_order?: number;
    is_active?: boolean;
}

export interface RawGroupItem {
    id: string;
    label_key: string;
    icon?: string;
    bg_color?: string;
    sort_order?: number;
}

export interface FormattedFieldItem {
    id: string;
    key: string;
    label: string;
    type: string;
    ui_component: string;
    icon?: string;
    source_type?: string;
    is_osm?: boolean;
    osm_key?: string;
    osm_value?: string;
    parser_config?: Record<string, unknown>;
    is_visible_form?: boolean;
    is_visible_table?: boolean;
    ui_group?: string;
    sort_order?: number;
}

export type AlertType = 'info' | 'error' | 'success' | 'warning';

type ConfirmVariant = 'primary' | 'cancel' | 'danger' | 'success' | 'warning';

interface ConfirmOptions {
    confirmText?: string;
    cancelText?: string;
    confirmVariant?: ConfirmVariant;
    /** The person has to type this text before the action is available. */
    requiredText?: string;
}

export interface ConfirmState {
    id: number;
    isOpen: boolean;
    title: string;
    message: string;
    onConfirm: (() => void | Promise<void>) | null;
    confirmText: string;
    cancelText: string;
    confirmVariant: ConfirmVariant;
    requiredText?: string;
    isLoading: boolean;
}

export interface AlertState {
    isOpen: boolean;
    title: string;
    message: string;
    type: AlertType;
}

export interface ModalContextType {
    showConfirm: (title: string, message: string, onConfirm: () => void | Promise<void>, options?: ConfirmOptions) => void;
    showAlert: (title: string, message: string, type?: AlertType) => void;
}

export interface DynamicFormRendererProps {
    fieldsConfig: FormattedFieldItem[];
    formData: Record<string, unknown>;
    onChange: (key: string, value: unknown) => void;
    readOnly?: boolean;
}

export interface NotificationItem {
    id: string;
    message: string;
    type: 'info' | 'success' | 'warning' | 'error' | string;
    is_active: boolean;
    created_at: string;
}

export interface AiLogItem {
    id: string;
    created_at?: string | null;
    log_type?: 'system' | 'chat' | string | null;
    user_id?: string | null;
    user_email?: string | null;
    system_action?: string | null;
    prompt?: string | null;
    response?: string | null;
}

export interface AuditLogItem {
    id: string;
    created_at: string;
    admin_id?: string | null;
    /** Stays when the account of the admin is deleted. */
    actor_id?: string | null;
    action: string;
    target_table?: string;
    new_data?: Record<string, unknown> | null;
    old_data?: Record<string, unknown> | null;
}
