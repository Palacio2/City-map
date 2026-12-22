import { useState, useCallback } from 'react';
import type { FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCityCountryData } from './useCityCountryData';
import { usePopularCities } from './usePopularCities';
import { useRecentLocations } from './useRecentLocations';

export function useLocationSelect() {
  const navigate = useNavigate();
  const [selectedCountry, setSelectedCountry] = useState('');
  const [selectedCity, setSelectedCity] = useState('');

  const {
    countryOptions,
    cityOptions,
    isLoadingCountries,
    isLoadingCities,
    isCountriesError,
    isCitiesError,
  } = useCityCountryData(selectedCountry);

  const {
    popularCities,
    isLoadingPopular,
  } = usePopularCities(selectedCountry);

  const {
    recentLocations,
    addRecentLocation,
    removeRecentLocation,
    clearRecentLocations,
  } = useRecentLocations();

  const handleCountryChange = useCallback((val: string) => {
    setSelectedCountry(val);
    setSelectedCity('');
  }, []);

  const handleCityChange = useCallback((val: string) => {
    setSelectedCity(val);
  }, []);

  const navigateToMap = useCallback(
    (country: string, city: string) => {
      if (country && city) {
        addRecentLocation(country, city);
        navigate(`/map/${encodeURIComponent(country)}/${encodeURIComponent(city)}`);
      }
    },
    [navigate, addRecentLocation]
  );

  const handleSubmit = useCallback(
    (e: FormEvent) => {
      e.preventDefault();
      navigateToMap(selectedCountry, selectedCity);
    },
    [selectedCountry, selectedCity, navigateToMap]
  );

  const handleDirectSelect = useCallback(
    (country: string, city: string) => {
      setSelectedCountry(country);
      setSelectedCity(city);
      navigateToMap(country, city);
    },
    [navigateToMap]
  );

  return {
    selectedCountry, selectedCity, countryOptions, cityOptions, isLoadingCountries, isLoadingCities,
    isCountriesError, isCitiesError,
    popularCities, isLoadingPopular, recentLocations, removeRecentLocation, clearRecentLocations,
    handleCountryChange, handleCityChange, handleSubmit, handleDirectSelect
  };
}
