import ManualSidebar from './ManualSidebar';
import ManualEditor from './ManualEditor';
import { useManualSelection } from '../hooks/useManualSelection';

export default function ManualTab() {
    const { selection, initialIds } = useManualSelection();
    const { selectedCity, selectedDistrict, setSelectedDistrict } = selection;

    return (
        <div className="flex flex-col lg:flex-row gap-5 w-full h-[calc(100vh-100px)] min-h-[600px]">
            <div className="w-full lg:w-80 shrink-0 flex flex-col h-auto lg:h-full overflow-y-auto pr-1 scrollbar-thin">
                <ManualSidebar {...selection} {...initialIds} />
            </div>
            <div className="flex-1 min-w-0 h-auto lg:h-full overflow-y-auto pr-1 pb-6 scrollbar-thin">
                <ManualEditor
                    key={selectedDistrict?.id || 'empty'}
                    selectedCity={selectedCity}
                    selectedDistrict={selectedDistrict}
                    setSelectedDistrict={setSelectedDistrict}
                />
            </div>
        </div>
    );
}
