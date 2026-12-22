import { processLocalOsmData } from '../osmProcessor.js';
import { PARSER_CONFIG } from '../../config/parserConfig.js';
import { resolvePbfFile } from '../pbfFiles.js';

export const osmAdapter = {
    async fetchData(config, fields, logger) {
        if (!config.pbfFileName) return {};
        const filePath = await resolvePbfFile(PARSER_CONFIG.PATHS.DATA_DIR, config.pbfFileName);
        return await processLocalOsmData(filePath, config.districtsData, fields, (message, status) => logger.log(message, status));
    }
};
