import { supabase } from '../utils/supabase.js';
import { authorizeResults, scopeParserJobs } from './parserAuthorization.js';

// `actor` is { access, userId } from the verified session, never from the request body.
const visibleJobs = ({ access, userId }, columns) =>
    scopeParserJobs(supabase.from('parser_jobs').select(columns), access, userId);

async function readLatest(query) {
    const { data, error } = await query.limit(1).maybeSingle();
    if (error) throw error;
    return data;
}

const latestFinishedJob = (actor, columns) => readLatest(visibleJobs(actor, columns)
    .eq('status', 'completed')
    .not('results', 'is', null)
    .order('completed_at', { ascending: false }));

async function writeLatestResults(actor, results) {
    const job = await latestFinishedJob(actor, 'id');
    if (!job) return;
    const { error } = await supabase.from('parser_jobs').update({ results }).eq('id', job.id);
    if (error) throw error;
}

/** Log lines of the newest job, oldest first; an empty array when there are none. */
export async function getLatestLogLines(actor, limit = Infinity) {
    const job = await readLatest(visibleJobs(actor, 'logs')
        .in('status', ['running', 'pending', 'completed', 'failed'])
        .order('created_at', { ascending: false }));
    const logs = job?.logs ?? [];
    return logs.slice(Math.max(0, logs.length - limit))
        .map(log => `[${log.timestamp}] [${log.status}] ${log.message}`);
}

export const getLatestResults = async (actor) => (await latestFinishedJob(actor, 'results'))?.results || [];

export const clearLatestResults = (actor) => writeLatestResults(actor, null);

export async function replaceLatestResults(actor, rows) {
    // An empty list is the only batch without districts to authorize.
    if (!Array.isArray(rows) || rows.length > 0) await authorizeResults(supabase, actor.access, rows);
    await writeLatestResults(actor, rows);
}
