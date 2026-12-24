import { getCountryAdapter } from '../../countries/index.js';
import { LOGS } from '../../config/logTemplates.js';

export const gusAdapter = {
    async fetchData(config, fields, logger) {
        try {
            const stats = await getCountryAdapter(config.countryCode).getMacroStats(config.cityName, config.bdlUnit);
            if (Object.values(stats).every(value => value == null)) logger.log('GUS API: дані не отримано', 'WARNING');
            else logger.log(LOGS.MACRO_SUCCESS(config.cityName, stats), 'SUCCESS');
            return stats;
        } catch (e) {
            logger.log(`GUS API Error: ${e.message}`, 'ERROR');
            return {};
        }
    }
};
