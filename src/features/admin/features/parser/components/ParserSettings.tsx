import { useMemo } from 'react';
import { getRegionsForCountry } from '@/features/admin/core/utils/countryHelpers';
import { useTranslation } from 'react-i18next';
import { FormGroup, Input } from '@/features/admin/core/ui/Input';
import { CustomSelect, SelectOption } from '@/shared/ui/CustomSelect';
import { RefreshButton } from '@/features/admin/core/ui/RefreshButton';
import { FaFileCode, FaGlobe, FaCity, FaMapMarkedAlt } from 'react-icons/fa';
import { useParserContext } from '../context/useParserContext';

export default function ParserSettings() {
    const {
        country, setCountry,
        city, setCity,
        region, setRegion,
        logic: { countries: countriesList, availableFiles, loadAvailableFiles },
        allowedCities: citiesList,
        pbfFile, setPbfFile
    } = useParserContext();
    const { t } = useTranslation('db');
    const availableRegions = getRegionsForCountry(country?.name);

    const pbfOptions: SelectOption[] = useMemo(() => [
        { value: '', label: t('admin_parser.settings.select_pbf') },
        ...availableFiles.map(file => ({
            value: file,
            label: file,
            icon: <FaFileCode className="text-primary text-xs" />
        }))
    ], [availableFiles, t]);

    const countryOptions: SelectOption[] = useMemo(() => [
        { value: '', label: t('admin_parser.settings.select_country') },
        ...countriesList.map(c => ({
            value: c.id,
            label: c.name,
            icon: <FaGlobe className="text-textMuted text-xs" />
        }))
    ], [countriesList, t]);

    const cityOptions: SelectOption[] = useMemo(() => [
        { value: '', label: t('admin_parser.settings.select_city') },
        ...citiesList.map(c => ({
            value: c.id,
            label: c.name,
            icon: <FaCity className="text-textMuted text-xs" />
        }))
    ], [citiesList, t]);

    const regionOptions: SelectOption[] = useMemo(() => [
        { value: '', label: t('admin_parser.settings.select_region') },
        ...availableRegions.map(r => ({ value: r, label: r, icon: <FaMapMarkedAlt className="text-textMuted text-xs" /> }))
    ], [availableRegions, t]);

    return (
        <div className="grid grid-cols-1 sm:grid-cols-3 md:grid-cols-4 gap-4">
            <FormGroup label={t('admin_parser.settings.country')} className="mb-0">
                <CustomSelect
                    options={countryOptions}
                    value={country?.id || ''}
                    onChange={(val) => {
                        const c = countriesList.find(x => x.id === val);
                        setCountry(c || null);
                        setCity(null);
                        setRegion('');
                    }}
                />
            </FormGroup>

            <FormGroup label={t('admin_parser.settings.city')} className="mb-0">
                <CustomSelect
                    options={cityOptions}
                    value={city?.id || ''}
                    disabled={!country}
                    onChange={(val) => {
                        const foundCity = citiesList.find(x => x.id === val);
                        setCity(foundCity || null);
                    }}
                />
            </FormGroup>

            <FormGroup label={t('admin_parser.settings.region')} className="mb-0 md:col-span-2">
                {availableRegions.length > 0 ? (
                    <CustomSelect
                        options={regionOptions}
                        value={region}
                        onChange={(val) => setRegion(String(val))}
                        disabled={!city}
                    />
                ) : (
                    <Input
                        type="text"
                        value={region}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => setRegion(e.target.value)}
                        placeholder={t('admin_parser.settings.manual_region')}
                        disabled={!city}
                        className="h-10"
                    />
                )}
            </FormGroup>

            <FormGroup label={t('admin_parser.settings.pbf_file')} className="mb-0 sm:col-span-3 md:col-span-4">
                <div className="flex items-center gap-2">
                    <div className="flex-1">
                        {availableFiles.length === 0 ? (
                            <div className="p-2 text-center text-textMuted bg-surface rounded-xl border border-dashed border-border text-xs font-medium">
                                {t('admin_parser.tab.empty_folder')}
                            </div>
                        ) : (
                            <CustomSelect
                                options={pbfOptions}
                                value={pbfFile}
                                onChange={(val) => setPbfFile(String(val))}
                            />
                        )}
                    </div>
                    <RefreshButton onClick={() => { void loadAvailableFiles(); }} />
                </div>
            </FormGroup>
        </div>
    );
}
