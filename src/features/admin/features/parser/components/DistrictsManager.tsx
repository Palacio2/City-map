import DbDistrictsPanel from './DbDistrictsPanel';
import FoundDistrictsPanel from './FoundDistrictsPanel';

export default function DistrictsManager() {
    return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <FoundDistrictsPanel />
            <DbDistrictsPanel />
        </div>
    );
}
