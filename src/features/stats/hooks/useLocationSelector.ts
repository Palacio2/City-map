import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { fetchCountries, fetchCitiesByCountry } from '@/features/locationSelect/api/cityCountryApi';
import { fetchDistrictsWithFilters } from '@/shared/api/districtsApi';
import type { DistrictData } from '@/shared/types/district.types';
import type { DistrictSelection, LocationSelectorModalProps, TrackedLocation } from '../types/locationSelector';

const CLOSE_ANIMATION_MS = 400;
const NO_TRACKED_LOCATIONS: TrackedLocation[] = [];

export function useLocationSelector(props: LocationSelectorModalProps) {
  const { onClose, includeDistrict = false, trackedLocations = NO_TRACKED_LOCATIONS, maxSelection = null } = props;
  const { t } = useTranslation('db');

  const [countries, setCountries] = useState<string[]>([]);
  const [cities, setCities] = useState<string[]>([]);
  const [districts, setDistricts] = useState<DistrictData[]>([]);
  const [selectedCountry, setSelectedCountry] = useState('');
  const [selectedCity, setSelectedCity] = useState('');
  const [selectedDistricts, setSelectedDistricts] = useState<DistrictSelection[]>([]);
  const [loading, setLoading] = useState({ countries: true, cities: false, districts: false });
  const [error, setError] = useState<string | null>(null);
  const [optionsError, setOptionsError] = useState<string | null>(null);
  const [isClosing, setIsClosing] = useState(false);
  const districtsCache = useRef<Record<string, DistrictData[]>>({});
  // Only the response to the latest country/city choice may update the lists.
  const latestRequest = useRef(0);

  useEffect(() => {
    let isMounted = true;
    fetchCountries()
      .then(data => { if (isMounted) setCountries(data.map(i => i.value)); })
      .catch(() => { if (isMounted) setError(t('stats.errors.load_failed')); })
      .finally(() => { if (isMounted) setLoading(p => ({ ...p, countries: false })); });
    return () => { isMounted = false; };
  }, [t]);

  const loadOptions = async <T,>(kind: 'cities' | 'districts', load: () => Promise<T>, apply: (data: T) => void) => {
    const request = latestRequest.current;
    setLoading(p => ({ ...p, [kind]: true }));
    try {
      const data = await load();
      if (request === latestRequest.current) apply(data);
    } catch (err) {
      console.error(`Failed to load ${kind}:`, err);
      if (request === latestRequest.current) setOptionsError(t('stats.errors.load_failed'));
    } finally {
      if (request === latestRequest.current) setLoading(p => ({ ...p, [kind]: false }));
    }
  };

  const startSelection = () => {
    latestRequest.current += 1;
    setOptionsError(null);
    setDistricts([]);
    setLoading(p => ({ ...p, cities: false, districts: false }));
  };

  const handleCountryChange = async (value: string | number) => {
    const country = String(value);
    startSelection();
    setSelectedCountry(country);
    setSelectedCity('');
    setCities([]);
    setSelectedDistricts([]);
    if (country) await loadOptions('cities', () => fetchCitiesByCountry(country), data => setCities(data.map(i => i.value)));
  };

  const handleCityChange = async (value: string | number) => {
    const city = String(value);
    startSelection();
    setSelectedCity(city);
    if (!includeDistrict || !city || !selectedCountry) return;
    const cacheKey = `${selectedCountry}_${city}`;
    const cached = districtsCache.current[cacheKey];
    if (cached) {
      setDistricts(cached);
      return;
    }
    await loadOptions('districts', () => fetchDistrictsWithFilters(selectedCountry, city), data => {
      districtsCache.current[cacheKey] = data;
      setDistricts(data);
    });
  };

  const availableDistricts = useMemo(() => districts.filter(({ name }) =>
    !selectedDistricts.some(sd => sd.name === name && sd.city === selectedCity)
    && !trackedLocations.some(l => l.country === selectedCountry && l.city === selectedCity && l.district === name)
  ), [districts, selectedDistricts, trackedLocations, selectedCountry, selectedCity]);

  const addDistrict = (district: DistrictData) => {
    if (maxSelection !== null && selectedDistricts.length >= maxSelection) {
      alert(t('stats.errors.limit_reached', { max: maxSelection }));
      return;
    }
    setSelectedDistricts(prev => [...prev, {
      ...district, name: district.name ?? '', city: selectedCity, country: selectedCountry,
    }]);
  };

  const removeDistrict = (district: DistrictSelection) =>
    setSelectedDistricts(prev => prev.filter(d => !(d.name === district.name && d.city === district.city)));

  const closeThen = (action: () => void) => {
    // A second click during the exit animation must not repeat the action.
    if (isClosing) return;
    setIsClosing(true);
    setTimeout(action, CLOSE_ANIMATION_MS);
  };

  const handleClose = () => closeThen(onClose);

  const isFormValid = includeDistrict ? selectedDistricts.length > 0 : !!selectedCountry && !!selectedCity;

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!isFormValid) return;
    closeThen(() => {
      if (props.includeDistrict) props.onSubmit(selectedDistricts);
      else props.onSubmit({ country: selectedCountry, city: selectedCity });
    });
  };

  const countryOptions = useMemo(() => [
    { value: '', label: loading.countries ? t('stats.status.loading') : t('stats.placeholders.select_country') },
    ...countries.map(c => ({ value: c, label: c })),
  ], [countries, loading.countries, t]);

  const cityOptions = useMemo(() => [
    { value: '', label: !selectedCountry ? t('stats.status.select_country_first') : loading.cities ? t('stats.status.loading') : t('stats.placeholders.select_city') },
    ...cities.map(c => ({ value: c, label: c })),
  ], [cities, selectedCountry, loading.cities, t]);

  return {
    selectedCountry, selectedCity, selectedDistricts, availableDistricts, countryOptions, cityOptions,
    loading, error, optionsError, isClosing, isFormValid,
    handleCountryChange, handleCityChange, addDistrict, removeDistrict, handleSubmit, handleClose,
  };
}
