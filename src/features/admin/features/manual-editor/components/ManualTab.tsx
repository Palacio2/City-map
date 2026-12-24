import { useEffect, useRef } from 'react';
import ManualSidebar from './ManualSidebar';
import ManualEditor from './ManualEditor';
import { useManualSelection } from '../hooks/useManualSelection';

export default function ManualTab() {
    const { selection, initialIds } = useManualSelection();
    const { selectedCity, selectedDistrict, setSelectedDistrict } = selection;

    const editorRef = useRef<HTMLDivElement>(null);
    const districtId = selectedDistrict?.id;

    // On a narrow screen the editor stands under the lists: bring it into view once a district is chosen.
    useEffect(() => {
        if (districtId && window.matchMedia?.('(max-width: 1023px)').matches) editorRef.current?.scrollIntoView({ block: 'start' });
    }, [districtId]);

    return (
        <div className="flex flex-col lg:flex-row gap-4 sm:gap-5 w-full lg:h-[calc(100dvh-var(--header-height)-1px-3rem)] lg:min-h-[500px]">
            <div className="w-full lg:w-80 shrink-0 flex flex-col h-auto lg:h-full lg:overflow-y-auto lg:pr-1 scrollbar-thin">
                <ManualSidebar {...selection} {...initialIds} />
            </div>
            <div ref={editorRef} className="flex-1 min-w-0 h-auto lg:h-full lg:overflow-y-auto lg:pr-1 scrollbar-thin">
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
