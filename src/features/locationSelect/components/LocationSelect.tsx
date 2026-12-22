import { useLocationSelect } from '../hooks/useLocationSelect';
import { LocationBackdrop } from './LocationBackdrop';
import { LocationHero } from './LocationHero';
import { LocationDualSelector } from './LocationDualSelector';
import { RecentLocations } from './RecentLocations';
import { PopularLocations } from './PopularLocations';

export default function LocationSelect() {
  const {
    selectedCountry, selectedCity, countryOptions, cityOptions, isLoadingCountries, isLoadingCities,
    isCountriesError, isCitiesError,
    popularCities, isLoadingPopular, recentLocations, removeRecentLocation, clearRecentLocations,
    handleCountryChange, handleCityChange, handleSubmit, handleDirectSelect
  } = useLocationSelect();

  return (
    <div className="relative w-full flex-1 flex flex-col items-center justify-start pt-4 sm:pt-10 pb-12 sm:pb-20 px-0 sm:px-6 animate-fadeIn overflow-x-hidden">
      <LocationBackdrop />

      <div className="relative z-10 w-full max-w-5xl flex flex-col items-center">
        <LocationHero />

        <RecentLocations
          locations={recentLocations}
          onSelect={handleDirectSelect}
          onRemove={removeRecentLocation}
          onClearAll={clearRecentLocations}
        />

        <LocationDualSelector
          countryOptions={countryOptions}
          cityOptions={cityOptions}
          selectedCountry={selectedCountry}
          selectedCity={selectedCity}
          onCountryChange={handleCountryChange}
          onCityChange={handleCityChange}
          onSubmit={handleSubmit}
          isLoadingCountries={isLoadingCountries}
          isLoadingCities={isLoadingCities}
          isCountriesError={isCountriesError}
          isCitiesError={isCitiesError}
        />

        <PopularLocations
          selectedCountry={selectedCountry}
          popularCities={popularCities}
          isLoading={isLoadingPopular}
          onSelectLocation={handleDirectSelect}
        />
      </div>
    </div>
  );
}
