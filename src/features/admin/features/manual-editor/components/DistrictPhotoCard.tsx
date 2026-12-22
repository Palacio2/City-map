import { useTranslation } from 'react-i18next';
import { FaImage, FaUpload } from 'react-icons/fa';
import { useActionGuard } from '@/features/admin/core/hooks/useActionGuard';

interface DistrictPhotoCardProps {
    districtName: string;
    photoPreview: string | null;
    onFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

export default function DistrictPhotoCard({ districtName, photoPreview, onFileChange }: DistrictPhotoCardProps) {
    const { t } = useTranslation('db');
    const { canDo } = useActionGuard();

    return (
        <div className="bg-surface rounded-2xl border border-[#d6ccbf] dark:border-[#4a3f37] shadow-xs overflow-hidden">
            <div className="px-5 py-3.5 border-b border-[#d6ccbf] dark:border-[#4a3f37] bg-main/50 flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <FaImage className="text-textMuted text-xs" />
                    <span className="text-xs font-bold text-textMain">{t('admin_manual.editor.photo_title')}</span>
                </div>
            </div>
            <div className="p-4 sm:p-5 bg-main/20">
                {photoPreview ? (
                    <div className="relative w-full h-80 rounded-2xl overflow-hidden border border-[#d6ccbf] dark:border-[#4a3f37] group shadow-xs">
                        <img src={photoPreview} alt={districtName} className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-102" />
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                            {canDo('manual.save') && (
                                <label className="cursor-pointer bg-surface text-textMain px-4 py-2.5 rounded-xl text-xs font-bold shadow-lg flex items-center gap-2 hover:bg-hover transition-colors">
                                    <FaUpload /> {t('admin_manual.editor.change_cover')}
                                    <input type="file" accept="image/*" onChange={onFileChange} className="hidden" />
                                </label>
                            )}
                        </div>
                    </div>
                ) : (
                    <label className={`flex flex-col items-center justify-center w-full h-64 border border-dashed border-[#d6ccbf] dark:border-[#4a3f37] rounded-2xl bg-surface ${canDo('manual.save') ? 'cursor-pointer hover:bg-hover transition-colors' : 'opacity-50'}`}>
                        <FaUpload className="text-textMuted text-2xl mb-2" />
                        <span className="text-xs font-bold text-primary">{t('admin_manual.editor.upload_cover')}</span>
                        <span className="text-[11px] text-textMuted mt-1 font-medium">{t('admin_manual.editor.upload_hint')}</span>
                        {canDo('manual.save') && <input type="file" accept="image/*" onChange={onFileChange} className="hidden" />}
                    </label>
                )}
            </div>
        </div>
    );
}
