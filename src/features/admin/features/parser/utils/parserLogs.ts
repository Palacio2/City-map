import type { LogEntry } from '../types';

const LEVELS: Record<string, LogEntry['type']> = { ERROR: 'error', WARNING: 'warning' };

/** Server lines look like `[time] [STATUS] message`; the newest entry goes first. */
export const parseParserLog = (text: string): LogEntry[] => text
    .split('\n')
    .filter(Boolean)
    .map((line, id): LogEntry => {
        const match = line.match(/^\[(.*?)\] (.*)/);
        if (!match) return { id, time: '', msg: line, type: 'info' };
        const status = match[2].match(/^\[(\w+)\]/)?.[1] ?? '';
        return { id, time: match[1], msg: match[2], type: LEVELS[status] ?? 'info' };
    })
    .reverse();
