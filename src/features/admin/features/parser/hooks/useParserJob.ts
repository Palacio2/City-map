import { useState, useEffect, useRef, useCallback } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { useModals } from '@/features/admin/core/context/useModals';
import { adminParserApi } from '../api/adminParserApi';
import type { LogEntry, ParsedDistrictRowItem, ParserConfig } from '../types';
import { parseParserLog } from '../utils/parserLogs';

const POLL_KEY = ['parserStatusPoll'];

/** Starts the background parser job, follows its status and log, and keeps its unsaved results. */
export function useParserJob() {
    const { t } = useTranslation('db');
    const { showAlert } = useModals();
    const queryClient = useQueryClient();
    const [loading, setLoading] = useState(false);
    const [isParsing, setIsParsing] = useState(false);
    const [logs, setLogs] = useState<LogEntry[]>([]);
    const [parsedData, setParsedData] = useState<ParsedDistrictRowItem[]>([]);
    const prevLogContentRef = useRef('');
    const isParsingRef = useRef(false);

    useEffect(() => { isParsingRef.current = isParsing; }, [isParsing]);

    const { data: pollData } = useQuery({
        queryKey: POLL_KEY,
        // A failed status or results request rejects the poll: the job state is then
        // unknown, so the previous one stays and the next poll tries again.
        queryFn: async () => {
            const [text, status] = await Promise.all([
                adminParserApi.getCurrentLog().catch(() => ''),
                adminParserApi.getStatus()
            ]);
            // Fetch results ONLY if we were parsing and now it finished
            const newResults = !status.isParsing && isParsing ? await adminParserApi.getPendingResults() : null;
            return { text, status, newResults };
        },
        refetchInterval: isParsing ? 2000 : 10000, // Poll every 2s when parsing, otherwise every 10s to stay synced
        refetchIntervalInBackground: true,
        refetchOnWindowFocus: true
    });

    useEffect(() => {
        if (!pollData) return;
        const { text, status, newResults } = pollData;

        if (text && text !== prevLogContentRef.current) {
            prevLogContentRef.current = text;
            setLogs(parseParserLog(text));
        }
        // Cached poll data may repeat results of an already handled job after a remount.
        if (isParsingRef.current && newResults && newResults.length > 0) setParsedData(newResults);
        setIsParsing(status.isParsing);
    }, [pollData]);

    // Results of a finished job stay on the server until they are saved or discarded.
    useEffect(() => {
        let active = true;
        const restoreResults = async () => {
            try {
                const status = await adminParserApi.getStatus();
                if (status.isParsing) {
                    if (active) setIsParsing(true);
                    return;
                }
                const results = await adminParserApi.getPendingResults();
                if (active && !isParsingRef.current && results?.length > 0) setParsedData(results);
            } catch (error) {
                console.error('Parser results were not restored:', error);
            }
        };
        restoreResults();
        return () => { active = false; };
    }, []);

    const clearLogs = useCallback(() => {
        setLogs([]);
        prevLogContentRef.current = '';
    }, []);

    const runOfflineOsmParser = useCallback(async (config: ParserConfig) => {
        setLoading(true);
        clearLogs();
        try {
            await adminParserApi.deletePendingResults();
            await adminParserApi.runOfflineParser(config);
            // A poll sent before the start would report "not parsing" and hide this job.
            await queryClient.cancelQueries({ queryKey: POLL_KEY });
            setParsedData([]);
            setIsParsing(true);
        } catch (e: unknown) {
            const msg = e instanceof Error ? e.message : 'Unknown error';
            setLogs([{ id: Date.now(), msg: `${t('admin_parser.errors.start_parser')}: ${msg}`, type: 'error' }]);
            showAlert(t('common.error'), t('admin_parser.errors.start_parser'), 'error');
        } finally {
            setLoading(false);
        }
    }, [clearLogs, queryClient, showAlert, t]);

    const removeParsedItem = useCallback((districtId: string) => {
        const remaining = parsedData.filter(item => item.district_id !== districtId);
        setParsedData(remaining);
        adminParserApi.updatePending(remaining).catch(() => {});
    }, [parsedData]);

    const clearResults = useCallback(async () => {
        setParsedData([]);
        await adminParserApi.deletePendingResults().catch(() => {});
    }, []);

    const downloadLogs = useCallback(async () => {
        try {
            const text = await adminParserApi.getCurrentLog();
            const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `parser_log_${new Date().toISOString().slice(0, 10)}.txt`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            window.URL.revokeObjectURL(url);
        } catch {
            showAlert(t('common.error'), t('admin_parser.errors.download_logs'), 'error');
        }
    }, [showAlert, t]);

    return {
        loading, isParsing, logs, setLogs, parsedData, setParsedData, runOfflineOsmParser,
        removeParsedItem, clearResults, clearLogs, downloadLogs
    };
}
