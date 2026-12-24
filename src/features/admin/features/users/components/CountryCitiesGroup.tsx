import { FaCheck, FaGlobe } from 'react-icons/fa';
import type { CityData } from '../types';

interface CountryCitiesGroupProps {
    countryName: string;
    cities: CityData[];
    adminCities: string[];
    onToggleCountry: (cities: CityData[]) => void;
    onToggleCity: (cityId: string) => void;
}

export default function CountryCitiesGroup({ countryName, cities, adminCities, onToggleCountry, onToggleCity }: CountryCitiesGroupProps) {
    const selectedCount = cities.filter(c => adminCities.includes(c.id)).length;
    const allSelected = cities.length > 0 && selectedCount === cities.length;

    return (
        <div className="flex flex-col gap-2.5 bg-surface border border-[#d6ccbf] dark:border-[#4a3f37] rounded-2xl p-3.5 shadow-2xs">
            <div className="flex items-center justify-between pb-2 border-b border-[#d6ccbf] dark:border-[#4a3f37]">
                <button
                    type="button"
                    aria-pressed={allSelected ? true : selectedCount > 0 ? 'mixed' : false}
                    onClick={() => onToggleCountry(cities)}
                    className="flex items-center gap-2 hover:opacity-80 transition-opacity cursor-pointer"
                >
                    <div className={`w-4 h-4 rounded-md border flex items-center justify-center text-[9px] transition-colors ${
                        allSelected 
                            ? 'bg-primary border-primary text-onAccent' 
                            : selectedCount > 0 
                                ? 'bg-primary-subtle border-primary text-primary font-bold' 
                                : 'bg-main border-[#d6ccbf] dark:border-[#4a3f37] text-transparent'
                    }`}>
                        <FaCheck />
                    </div>
                    <FaGlobe className="text-textMuted text-xs" />
                    <span className="text-xs font-bold text-textMain">
                        {countryName}
                    </span>
                </button>

                <span className="text-[11px] font-mono font-bold text-textMuted bg-main px-2 py-0.5 rounded-md border border-[#d6ccbf] dark:border-[#4a3f37]">
                    {selectedCount} / {cities.length}
                </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {cities.map(city => {
                    const isActive = adminCities.includes(city.id);
                    return (
                        <button
                            key={city.id}
                            type="button"
                            aria-pressed={isActive}
                            onClick={() => onToggleCity(city.id)}
                            className={`flex items-center gap-2 p-2 rounded-xl border text-xs text-left transition-all cursor-pointer ${
                                isActive 
                                    ? 'bg-primary-subtle border-primary/30 text-primary font-bold shadow-2xs' 
                                    : 'bg-main/40 border-[#d6ccbf] dark:border-[#4a3f37] hover:bg-hover text-textMuted hover:text-textMain'
                            }`}
                        >
                            <div className={`w-3.5 h-3.5 rounded-sm border flex items-center justify-center text-[8px] shrink-0 transition-colors ${
                                isActive ? 'bg-primary border-primary text-onAccent' : 'bg-surface border-[#d6ccbf] dark:border-[#4a3f37] text-transparent'
                            }`}>
                                <FaCheck />
                            </div>
                            <span className="truncate">{city.name}</span>
                        </button>
                    );
                })}
            </div>
        </div>
    );
}
