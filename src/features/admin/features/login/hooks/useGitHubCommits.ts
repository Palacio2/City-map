import { useState, useEffect } from 'react';
import { fetchLatestCommits } from '../api/githubApi';
import { FALLBACK_COMMITS } from '../config/loginConfig';
import type { GitHubCommit } from '../types';

export function useGitHubCommits() {
  const [commits, setCommits] = useState<GitHubCommit[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    let mounted = true;
    fetchLatestCommits()
      .catch(() => FALLBACK_COMMITS)
      .then(result => {
        if (!mounted) return;
        setCommits(result);
        setLoading(false);
      });
    return () => { mounted = false; };
  }, []);

  return { commits, loading };
}
