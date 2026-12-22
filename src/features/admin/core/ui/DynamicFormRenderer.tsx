import React, { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { CompactFieldRenderer } from './CompactFieldRenderer';
import { DynamicFormRendererProps, FormattedFieldItem } from '../types/ui.types';

export const DynamicFormRenderer: React.FC<DynamicFormRendererProps> = React.memo(({ fieldsConfig, formData, onChange, readOnly = false }) => {
    const { t } = useTranslation('db');

    const groupedFields = useMemo(() => {
        return (fieldsConfig || []).reduce((acc: Record<string, FormattedFieldItem[]>, field: FormattedFieldItem) => {
            if (!field.is_visible_form) return acc;
            const groupName = field.ui_group || 'general';
            if (!acc[groupName]) acc[groupName] = [];
            acc[groupName].push(field);
            return acc;
        }, {});
    }, [fieldsConfig]);

    return (
        <div className="flex flex-col gap-4">
            {Object.entries(groupedFields).map(([group, fields]) => {
                const textFields = fields.filter((f: FormattedFieldItem) => f.ui_component === 'textarea' || f.type === 'text');
                const compactFields = fields.filter((f: FormattedFieldItem) => f.ui_component !== 'textarea' && f.type !== 'text');
                const groupDisplayName = t(`common.categories.${group}`, group);

                return (
                    <div key={group} className="flex flex-col">
                        <div className="flex items-center gap-2.5 mb-2 pl-0.5">
                            <span className="px-2.5 py-0.5 rounded-lg bg-primary-subtle text-primary border border-primary/25 text-[10px] font-bold uppercase tracking-wider shadow-2xs">
                                {groupDisplayName}
                            </span>
                            <div className="flex-1 h-px bg-gradient-to-r from-[#d6ccbf] dark:from-[#4a3f37] to-transparent"></div>
                        </div>

                        {compactFields.length > 0 && (
                            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-2">
                                {compactFields.slice().sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0)).map((field: FormattedFieldItem) => (
                                    <CompactFieldRenderer
                                        key={field.id || field.key}
                                        field={field}
                                        value={formData[field.key]}
                                        onChange={onChange}
                                        readOnly={readOnly}
                                    />
                                ))}
                            </div>
                        )}

                        {textFields.length > 0 && (
                            <div className={`grid grid-cols-1 gap-2 ${compactFields.length > 0 ? 'mt-2' : ''}`}>
                                {textFields.slice().sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0)).map((field: FormattedFieldItem) => (
                                    <CompactFieldRenderer
                                        key={field.id || field.key}
                                        field={field}
                                        value={formData[field.key]}
                                        onChange={onChange}
                                        readOnly={readOnly}
                                    />
                                ))}
                            </div>
                        )}
                    </div>
                );
            })}
        </div>
    );
});

DynamicFormRenderer.displayName = 'DynamicFormRenderer';