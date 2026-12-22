import type { AdminTip, GitHubCommit } from '../types';

export const GITHUB_CONFIG = {
  owner: import.meta.env.VITE_GITHUB_OWNER || "Palacio2",
  repo: import.meta.env.VITE_GITHUB_REPO || "City-map",
};

export const ADMIN_TIPS: AdminTip[] = [
  {
    id: 1,
    title: "admin_panel.tips.title_1",
    items: [
      "admin_panel.tips.item_1_1",
      "admin_panel.tips.item_1_2"
    ]
  },
  {
    id: 2,
    title: "admin_panel.tips.title_2",
    items: [
      "admin_panel.tips.item_2_1",
      "admin_panel.tips.item_2_2"
    ]
  },
  {
    id: 3,
    title: "admin_panel.tips.title_3",
    items: [
      "admin_panel.tips.item_3_1",
      "admin_panel.tips.item_3_2"
    ]
  }
];

export const FALLBACK_COMMITS: GitHubCommit[] = [
  { sha: '8f2a1c', version: 'v1.0.3', message: 'Security & 2FA Enforcement', date: '', url: '#' },
  { sha: '4b1e9d', version: 'v1.0.2', message: 'Map engine & Tile styling update', date: '', url: '#' },
  { sha: '1c9a3b', version: 'v1.0.1', message: 'API Gateway Optimization', date: '', url: '#' }
];
