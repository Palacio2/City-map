import { requestLocal } from '@/shared/api/httpClient';
import type { FoundDistrict, ParsedDistrictRowItem, ParserConfig } from '../types';

export const adminParserApi = {
    findDistrictsOSM: (cityName: string): Promise<{ districts?: FoundDistrict[] }> => requestLocal('/geo/find-districts', 'POST', { cityName }),
    runOfflineParser: (config: ParserConfig) => requestLocal('/geo/run-osm-parser', 'POST', config),
    getStatus: (): Promise<{ isParsing: boolean }> => requestLocal('/geo/status'),
    getCurrentLog: (): Promise<string> => requestLocal('/geo/current-log', 'GET', null, true),
    getPbfFiles: (): Promise<string[]> => requestLocal('/geo/pbf-files'),
    getPendingResults: (): Promise<ParsedDistrictRowItem[]> => requestLocal('/geo/pending-results'),
    deletePendingResults: () => requestLocal('/geo/pending-results', 'DELETE'),
    updatePending: (newData: ParsedDistrictRowItem[]) => requestLocal('/geo/update-pending', 'POST', { newData }),
    saveParsedResults: (resultsArray: Record<string, unknown>[]) => requestLocal('/geo/db/save-results', 'POST', { resultsArray })
};
