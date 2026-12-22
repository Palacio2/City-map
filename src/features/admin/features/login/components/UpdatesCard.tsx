import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FaGithub, FaExternalLinkAlt, FaCopy, FaCheck } from 'react-icons/fa';
import { GITHUB_CONFIG } from '../config/loginConfig';
import { useGitHubCommits } from '../hooks/useGitHubCommits';

export default function UpdatesCard() {
  const { t } = useTranslation('db');
  const { commits, loading: commitsLoading } = useGitHubCommits();
  const [copiedSha, setCopiedSha] = useState<string | null>(null);

  const handleCopySha = async (sha: string) => {
    try {
      await navigator.clipboard.writeText(sha);
    } catch {
      return; // Clipboard is blocked: do not show the "copied" mark.
    }
    setCopiedSha(sha);
    setTimeout(() => setCopiedSha(null), 2000);
  };

  // A private repository or a GitHub limit leaves nothing true to show.
  if (!commitsLoading && !commits.length) return null;

  return (
    <div className="bg-white/70 dark:bg-[#2b2420]/60 backdrop-blur-xs border border-[#e8e0d5] dark:border-[#3d332c] rounded-2xl p-3.5 sm:p-4 shadow-xs">
      <div className="flex items-center justify-between mb-2">
        <p className="text-[10px] font-bold uppercase tracking-wider text-[#8a7f76] flex items-center gap-1.5 truncate">
          <FaGithub className="text-xs shrink-0" /> {t('admin_panel.updates.header')} ({GITHUB_CONFIG.owner}/{GITHUB_CONFIG.repo})
        </p>
      </div>

      <div className="space-y-2 border-l-2 border-[#e0d6cb] dark:border-[#423932] ml-1 pl-3">
        {commitsLoading ? (
          <div className="text-xs text-[#8a7f76]">{t('admin_panel.updates.loading')}</div>
        ) : (
          commits.map((commit, idx) => (
            <div key={commit.sha || idx} className="relative group">
              <span className={`absolute -left-[17px] top-1.5 w-2 h-2 rounded-full ring-4 ring-[#faf7f2] dark:ring-[#1f1a17] ${idx === 0 ? 'bg-[#c25e26]' : 'bg-[#b8ada2]'}`} />
              <div className="flex items-center gap-2">
                {commit.version && <span className="text-xs font-bold text-[#2a2421] dark:text-[#faf7f2]">{commit.version}</span>}
                <button
                  type="button"
                  onClick={() => handleCopySha(commit.sha)}
                  className="inline-flex items-center gap-1 text-[9px] font-mono text-[#8a7f76] hover:text-[#c25e26] bg-[#faf7f2] dark:bg-[#1a1614] px-1 py-0.5 rounded-sm border border-[#e8e0d5] dark:border-[#38312c] transition-colors"
                  title="Copy SHA"
                >
                  <span>{commit.sha}</span>
                  {copiedSha === commit.sha ? (
                    <FaCheck className="text-emerald-500 text-[8px]" />
                  ) : (
                    <FaCopy className="text-[8px]" />
                  )}
                </button>
              </div>
              <a
                href={commit.url}
                target="_blank"
                rel="noreferrer"
                className="text-[11px] text-[#6b625a] dark:text-[#a69c92] font-normal leading-tight line-clamp-1 group-hover:text-[#c25e26] transition-colors flex items-center gap-1 mt-0.5"
              >
                <span>{commit.message}</span>
                <FaExternalLinkAlt className="text-[9px] opacity-0 group-hover:opacity-100 transition-opacity" />
              </a>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
