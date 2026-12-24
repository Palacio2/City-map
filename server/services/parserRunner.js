import { LOGS } from '../config/logTemplates.js';
import { createJobLogger } from '../utils/logger.js';
import { runUniversalParser } from './parserCore.js';
import { queueService } from './queueService.js';

const HEARTBEAT_MS = 30_000;
const activeJobs = new Map();

const SOURCE_FLAGS = {
    useOSM: ['osm', 'osm_pbf'],
    useWAQI: ['api'],
    useGUS: ['gus'],
    useRCN: ['rcn'],
    useOtodom: ['scraper', 'otodom'],
};

const resolveSources = (config) => config.enabledSources?.length
    ? config.enabledSources
    : Object.entries(SOURCE_FLAGS).flatMap(([flag, sources]) => config[flag] ? sources : []);

async function failJob(config, logger, message) {
    await queueService.save({ ...config, status: 'failed', error: message }).catch(error => logger.error(error.message));
    logger.log(LOGS.ERR_CRITICAL(message), 'ERROR');
}

async function runJob(config, logger) {
    const startedAt = Date.now();
    const districtCount = config.districts?.length || 0;
    const heartbeat = setInterval(() => {
        queueService.heartbeat(config).catch(error => logger.error('Parser heartbeat failed: ' + error.message));
    }, HEARTBEAT_MS);
    try {
        logger.log(LOGS.START(config.cityName, districtCount));
        await runUniversalParser({ ...config, enabledSources: resolveSources(config) }, logger);
        logger.log(LOGS.END(districtCount, ((Date.now() - startedAt) / 1000).toFixed(1)), 'SUCCESS');
    } catch (error) {
        // During shutdown the job has already been released with its own reason.
        if (activeJobs.has(config.jobId)) await failJob(config, logger, error.message);
    } finally {
        clearInterval(heartbeat);
        activeJobs.delete(config.jobId);
        await logger.forceFlush();
    }
}

/** Claims the single parser slot and continues in the background; false when it is taken. */
export async function startParserJob(config) {
    if (!await queueService.acquire(config)) return false;
    const logger = createJobLogger(config.jobId, config.leaseToken);
    activeJobs.set(config.jobId, { config, logger });
    void runJob(config, logger);
    return true;
}

/** Releases running jobs on shutdown, otherwise the parser stays busy until the lease expires. */
export async function interruptActiveJobs() {
    const interrupted = [...activeJobs.values()];
    activeJobs.clear();
    await Promise.all(interrupted.map(async ({ config, logger }) => {
        await failJob(config, logger, 'Сервер парсера зупинено');
        await logger.forceFlush();
    }));
}
