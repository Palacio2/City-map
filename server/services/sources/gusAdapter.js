import { getCountryAdapter } from '../../countries/index.js';
import { LOGS } from '../../config/logTemplates.js';

export const gusAdapter = {
    async fetchData(config, fields, logger) {
        try {
            await new Promise(resolve => setTimeout(resolve, 1000));
            const stats = await getCountryAdapter(config.countryCode).getMacroStats(config.cityName);
            if (Object.keys(stats).length === 0) logger.log('GUS API: дані не отримано', 'WARNING');
            else logger.log(LOGS.MACRO_SUCCESS(stats.salary, stats.density), 'SUCCESS');
            return stats;
        } catch (e) {
            logger.log(`GUS API Error: ${e.message}`, 'ERROR');
            return {};
        }
    }
};
