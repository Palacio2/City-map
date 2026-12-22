import DbDistrictsPanel from './DbDistrictsPanel';
import FoundDistrictsPanel from './FoundDistrictsPanel';

export default function DistrictsManager() {
    return (
        <div className="grid grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-[#d6ccbf] dark:divide-[#4a3f37] bg-surface rounded-b-2xl overflow-hidden">
            <FoundDistrictsPanel />
            <DbDistrictsPanel />
        </div>
    );
}
