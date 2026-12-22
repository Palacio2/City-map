import type { DistrictData } from '@/shared/types/district.types';

export interface SelectedLocation {
  country: string;
  city: string;
}

export interface DistrictSelection extends DistrictData {
  name: string;
  city: string;
  country: string;
}

export interface TrackedLocation extends SelectedLocation {
  district: string;
}

interface CitySelectorProps {
  includeDistrict?: false;
  onSubmit: (location: SelectedLocation) => void;
}

interface DistrictSelectorProps {
  includeDistrict: true;
  onSubmit: (districts: DistrictSelection[]) => void;
}

export type LocationSelectorModalProps = (CitySelectorProps | DistrictSelectorProps) & {
  onClose: () => void;
  trackedLocations?: TrackedLocation[];
  maxSelection?: number | null;
};
