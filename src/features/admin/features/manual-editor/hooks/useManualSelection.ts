import { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import type { Entity, EntityType } from '../types';

const UNKNOWN_NAME = '...';

const readEntity = (params: URLSearchParams, type: EntityType): Entity | null => {
    const id = params.get(type);
    return id ? { id, name: params.get(`${type}Name`) || UNKNOWN_NAME } : null;
};

/** Writes the entity to the URL params; returns whether anything changed. */
const writeEntity = (params: URLSearchParams, type: EntityType, entity: Entity | null): boolean => {
    const nameKey = `${type}Name`;
    if (!entity) {
        if (!params.has(type)) return false;
        params.delete(type);
        params.delete(nameKey);
        return true;
    }
    const hasName = Boolean(entity.name) && entity.name !== UNKNOWN_NAME;
    if (params.get(type) === entity.id && (!hasName || params.get(nameKey) === entity.name)) return false;
    params.set(type, entity.id);
    if (hasName) params.set(nameKey, entity.name);
    return true;
};

export function useManualSelection() {
    const [searchParams, setSearchParams] = useSearchParams();

    // Ініціалізуємо базовими значеннями з URL, якщо вони є
    const [selectedCountry, setSelectedCountry] = useState(() => readEntity(searchParams, 'country'));
    const [selectedCity, setSelectedCity] = useState(() => readEntity(searchParams, 'city'));
    const [selectedDistrict, setSelectedDistrict] = useState(() => readEntity(searchParams, 'district'));
    const isInitialMount = useRef(true);

    // Синхронізація зміни стейту з URL параметрами
    useEffect(() => {
        if (isInitialMount.current) {
            isInitialMount.current = false;
            return;
        }
        setSearchParams(prevParams => {
            const newParams = new URLSearchParams(prevParams);
            const changes = [
                writeEntity(newParams, 'country', selectedCountry),
                writeEntity(newParams, 'city', selectedCity),
                writeEntity(newParams, 'district', selectedDistrict)
            ];
            return changes.includes(true) ? newParams : prevParams;
        }, { replace: true });
    }, [selectedCountry, selectedCity, selectedDistrict, setSearchParams]);

    return {
        selection: { selectedCountry, setSelectedCountry, selectedCity, setSelectedCity, selectedDistrict, setSelectedDistrict },
        initialIds: {
            initialCountryId: searchParams.get('country'),
            initialCityId: searchParams.get('city'),
            initialDistrictId: searchParams.get('district')
        }
    };
}
