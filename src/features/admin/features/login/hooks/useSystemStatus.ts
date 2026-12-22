import { useState, useEffect } from 'react';
import { systemStatusApi, type ServiceStatus } from '../api/systemStatusApi';

const PING_INTERVAL_MS = 60_000;
const OFFLINE: ServiceStatus = { online: false, latency: 0 };

export function useSystemStatus() {
  const [dbStatus, setDbStatus] = useState(OFFLINE);
  const [apiStatus, setApiStatus] = useState(OFFLINE);
  const [stats, setStats] = useState({ users: 0, districts: 0, cities: 0 });

  useEffect(() => {
    let mounted = true;

    const ping = () => {
      void systemStatusApi.pingDatabase().then(status => { if (mounted) setDbStatus(status); });
      void systemStatusApi.pingGateway().then(status => { if (mounted) setApiStatus(status); });
    };

    ping();
    systemStatusApi.getPlatformStats()
      .then(result => { if (mounted) setStats(result); })
      .catch(err => console.error('Failed to load platform stats', err));

    const interval = setInterval(ping, PING_INTERVAL_MS);
    return () => {
      mounted = false;
      clearInterval(interval);
    };
  }, []);

  return { dbStatus, apiStatus, stats };
}
