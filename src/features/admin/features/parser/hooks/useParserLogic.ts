import { useQuery } from '@tanstack/react-query';
import { adminParserApi } from '../api/adminParserApi';
import type { EntityItem } from '../types';
import { useDistrictActions } from './useDistrictActions';
import { useParserGeography } from './useParserGeography';
import { useParserJob } from './useParserJob';

const EMPTY_FILES: string[] = [];

export const useParserLogic = (country: EntityItem | null, city: EntityItem | null) => {
    const geography = useParserGeography(country?.id, city?.id);
    const { setLogs, ...job } = useParserJob();
    const districtActions = useDistrictActions(city, setLogs);

    const { data: availableFiles = EMPTY_FILES, refetch: loadAvailableFiles } = useQuery({
        queryKey: ['pbfFiles'],
        queryFn: adminParserApi.getPbfFiles
    });

    return {
        ...geography,
        ...districtActions,
        ...job,
        loading: job.loading || districtActions.loading,
        availableFiles,
        loadAvailableFiles
    };
};
