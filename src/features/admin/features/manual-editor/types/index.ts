import type { GeoEntity } from '@/features/admin/core/types/geo.types';

export type Entity = GeoEntity;
export type EntityType = 'country' | 'city' | 'district';

export interface ManualSelection {
    selectedCountry: Entity | null;
    setSelectedCountry: (val: Entity | null) => void;
    selectedCity: Entity | null;
    setSelectedCity: (val: Entity | null) => void;
    selectedDistrict: Entity | null;
    setSelectedDistrict: (val: Entity | null) => void;
}

export interface ManualSidebarProps extends ManualSelection {
    initialCountryId?: string | null;
    initialCityId?: string | null;
    initialDistrictId?: string | null;
}

export interface SidebarListProps {
    title: string;
    parentName?: string;
    onAdd?: (() => void) | null;
    searchPlaceholder: string;
    items: Entity[];
    selectedItem: Entity | null;
    onSelect: (item: Entity) => void;
    onMapClick?: ((item: Entity) => void) | null;
    onDelete?: ((item: Entity) => void) | null;
    showEyeIcon?: boolean;
}

export type CompletenessStatus = 'green' | 'yellow' | 'red';
export type Completeness = Record<'geo' | 'photo' | 'pop' | 'prices' | 'infra', CompletenessStatus>;
