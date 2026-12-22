import { PARSER_CONFIG } from '../config/parserConfig.js';
import { RunParserSchema } from '../schemas/parserSchema.js';
import { listPbfFiles } from '../services/pbfFiles.js';
import { authorizeParserConfig } from '../services/parserAuthorization.js';
import { clearLatestResults, getLatestLogLines, getLatestResults, replaceLatestResults } from '../services/parserJobs.js';
import { startParserJob } from '../services/parserRunner.js';
import { queueService } from '../services/queueService.js';
import { findDistrictsOnOverpass } from '../services/sources/overpassDistricts.js';
import { parseRequest } from '../utils/parseRequest.js';
import { supabase } from '../utils/supabase.js';

const CONSOLE_LOG_LINES = 500;

const actorOf = (req) => ({ access: req.adminAccess, userId: req.user.id });

export const getStatus = async (req, res, next) => {
    try {
        res.json({ isParsing: await queueService.isLocked() });
    } catch (err) { next(err); }
};

export const getCurrentLog = async (req, res, next) => {
    try {
        res.send((await getLatestLogLines(actorOf(req), CONSOLE_LOG_LINES)).join('\n'));
    } catch (err) { next(err); }
};

export const downloadLog = async (req, res, next) => {
    try {
        const lines = await getLatestLogLines(actorOf(req));
        if (lines.length === 0) return res.status(404).send('Logs not found');
        res.setHeader('Content-disposition', 'attachment; filename=parser-combined.log');
        res.setHeader('Content-type', 'text/plain');
        res.send(lines.join('\n'));
    } catch (err) { next(err); }
};

export const getPbfFiles = async (req, res, next) => {
    try {
        res.json(await listPbfFiles(PARSER_CONFIG.PATHS.DATA_DIR));
    } catch (err) { next(err); }
};

export const getPendingResults = async (req, res, next) => {
    try {
        res.json(await getLatestResults(actorOf(req)));
    } catch (err) { next(err); }
};

export const deletePendingResults = async (req, res, next) => {
    try {
        await clearLatestResults(actorOf(req));
        res.json({ success: true });
    } catch (err) { next(err); }
};

export const updatePendingResults = async (req, res, next) => {
    try {
        await replaceLatestResults(actorOf(req), req.body.newData);
        res.json({ success: true });
    } catch (err) { next(err); }
};

export const findDistricts = async (req, res, next) => {
    try {
        const { cityName } = parseRequest(RunParserSchema.pick({ cityName: true }), req.body);
        res.json({ districts: await findDistrictsOnOverpass(cityName) });
    } catch (err) { next(err); }
};

export const runOsmParser = async (req, res, next) => {
    try {
        const input = parseRequest(RunParserSchema, req.body);
        const config = await authorizeParserConfig(supabase, req.adminAccess, req.user.id, input);
        if (!await startParserJob(config)) return res.status(409).json({ error: 'Parser busy' });
        res.status(202).json({ success: true });
    } catch (err) { next(err); }
};
