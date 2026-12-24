import { useMemo } from 'react';
import { FaEdit } from 'react-icons/fa';
import { useTranslation } from 'react-i18next';
import { formatDay } from '@/features/admin/core/utils/formatDate';
import { Badge } from '@/features/admin/core/ui/Badge';
import { saveActiveTab } from '@/features/admin/core/utils/activeTab';
import type { Column } from '@/features/admin/core/ui/DataTable';
import type { AttentionDistrict } from '../types';
import { getDistrictEditUrl } from '../utils/districts';

const openDistrictEditor = (district: AttentionDistrict) => {
    saveActiveTab('manual');
    window.location.href = getDistrictEditUrl(district);
};

export const useDistrictColumns = (canEdit: boolean) => {
    const { t, i18n } = useTranslation('db');

    return useMemo(() => {
        const cols: Column<AttentionDistrict>[] = [
            {
                header: t('admin_dashboard.tab.col_city'),
                render: (d) => (
                    <span className="text-textMuted font-medium text-sm truncate max-w-[100px] block">
                        {d.cityName}
                    </span>
                )
            },
            {
                header: t('admin_dashboard.tab.col_district'),
                render: (d) => (
                    <span className="font-bold text-textMain text-sm truncate max-w-[130px] block">
                        {d.name}
                    </span>
                )
            },
            {
                header: t('admin_dashboard.tab.col_status'),
                render: (d) => d.isAvailable
                    ? <Badge variant="success">{t('admin_dashboard.tab.status_pub')}</Badge>
                    : <Badge variant="default">{t('admin_dashboard.tab.status_hidden')}</Badge>
            },
            {
                header: t('admin_dashboard.tab.last_parsed'),
                render: (d) => d.lastUpdated
                    ? <span className={`tabular-nums text-sm font-semibold ${d.isOutdated ? 'text-rose-600' : 'text-textMain'}`}>{formatDay(d.lastUpdated, i18n.language)}</span>
                    : <Badge variant="danger">{t('admin_dashboard.tab.never')}</Badge>
            },
            {
                header: t('admin_dashboard.tab.col_issues'),
                render: (d) => (
                    <div className="flex gap-1.5 flex-wrap">
                        {d.missingPhoto && <Badge variant="danger">{t('admin_dashboard.tab.issue_photo')}</Badge>}
                        {d.missingGeo && <Badge variant="warning">{t('admin_dashboard.tab.issue_geo')}</Badge>}
                        {d.isOutdated && <Badge variant="danger">{t('admin_dashboard.tab.outdated_badge')}</Badge>}
                    </div>
                )
            }
        ];

        if (canEdit) {
            cols.push({
                header: t('admin_dashboard.tab.col_edit'),
                render: (d) => (
                    <div className="flex justify-end">
                        <button
                            type="button"
                            onClick={() => openDistrictEditor(d)}
                            className="w-9 h-9 inline-flex items-center justify-center shrink-0 text-textMuted hover:text-primary hover:bg-primary/10 rounded-xl transition-colors cursor-pointer"
                            title={t('admin_dashboard.tab.btn_edit')}
                        >
                            <FaEdit className="text-sm" />
                        </button>
                    </div>
                )
            });
        }
        return cols;
    }, [t, i18n.language, canEdit]);
};
