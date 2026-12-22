import { GITHUB_CONFIG } from '../config/loginConfig';
import type { GitHubCommit } from '../types';

interface CommitResponse {
  sha: string;
  commit: { author: { name: string; date: string }; message: string };
  html_url: string;
}

export async function fetchLatestCommits(): Promise<GitHubCommit[]> {
  const headers: HeadersInit = { 'Accept': 'application/vnd.github.v3+json' };
  const repoUrl = `https://api.github.com/repos/${GITHUB_CONFIG.owner}/${GITHUB_CONFIG.repo}`;

  const [commitsRes, tagsRes] = await Promise.all([
    fetch(`${repoUrl}/commits?per_page=3`, { headers }),
    fetch(`${repoUrl}/tags?per_page=3`, { headers })
  ]);
  if (!commitsRes.ok) throw new Error(`GitHub API error: ${commitsRes.status}`);

  const commits: CommitResponse[] = await commitsRes.json();
  const tags: { name?: string; commit?: { sha?: string } }[] = tagsRes.ok ? await tagsRes.json() : [];

  return commits.map(item => ({
    sha: item.sha.substring(0, 7),
    version: tags.find(tag => tag.commit?.sha === item.sha)?.name,
    message: item.commit.message.split('\n')[0],
    date: new Date(item.commit.author.date).toLocaleDateString(),
    url: item.html_url
  }));
}
