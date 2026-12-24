import { useTranslation } from 'react-i18next';
import { FaExternalLinkAlt } from 'react-icons/fa';
import { Input } from '@/features/admin/core/ui/Input';
import type { EntityItem } from '../types';

interface PropertyUrlListProps {
    districts: EntityItem[];
    urls: Record<string, string>;
    onChange: (districtId: string, url: string) => void;
}

export default function PropertyUrlList({ districts, urls, onChange }: PropertyUrlListProps) {
    const { t } = useTranslation('db');

    return (
        <div className="flex flex-col gap-2">
            <h4 className="m-0 text-xs font-bold text-textMain uppercase tracking-wider">
                {t('admin_parser.metrics_modal.otodom_title')}
            </h4>
            <div className="flex flex-col gap-2 max-h-40 overflow-y-auto pr-1 scrollbar-thin">
                {districts.map(d => {
                    const currentUrl = urls[d.id] || '';
                    const isValidUrl = currentUrl.startsWith('http');
                    return (
                        <div key={d.id} className="flex flex-col sm:flex-row sm:items-center gap-2 p-2 bg-main/50 rounded-xl border border-[#d6ccbf] dark:border-[#4a3f37]">
                            <span className="w-32 truncate font-semibold text-xs text-textMain">{d.name}</span>
                            <div className="flex flex-1 gap-2">
                                <Input
                                    type="text"
                                    value={currentUrl}
                                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => onChange(d.id, e.target.value)}
                                    placeholder="https://..."
                                    className="h-8 text-xs font-mono"
                                />
                                <a
                                    href={isValidUrl ? currentUrl : '#'}
                                    target={isValidUrl ? "_blank" : "_self"}
                                    rel="noopener noreferrer"
                                    className={`p-2 rounded-xl border flex items-center justify-center transition-colors ${
                                        isValidUrl
                                            ? 'bg-primary-subtle text-primary border-primary/20 hover:bg-primary hover:text-onAccent'
                                            : 'bg-surface text-textMuted border-[#d6ccbf] dark:border-[#4a3f37] opacity-50 cursor-not-allowed'
                                    }`}
                                    onClick={(e) => !isValidUrl && e.preventDefault()}
                                >
                                    <FaExternalLinkAlt className="text-xs" />
                                </a>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
