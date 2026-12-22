export const ProfileBackground = () => (
  <>
    <div className="fixed inset-0 pointer-events-none z-0 bg-body" />

    <div
      className="fixed inset-0 pointer-events-none z-0 opacity-[0.15] dark:opacity-[0.25]"
      style={{
        backgroundImage: 'radial-gradient(var(--border-color) 1.5px, transparent 1.5px)',
        backgroundSize: '28px 28px',
        maskImage: 'linear-gradient(to bottom, black 0%, transparent 85%)',
        WebkitMaskImage: 'linear-gradient(to bottom, black 0%, transparent 85%)',
      }}
    />

    <div className="ambient-glow-1" />
    <div className="ambient-glow-2" />

    <div
      className="fixed inset-0 pointer-events-none z-0 opacity-[0.03] dark:opacity-[0.04]"
      style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=%220 0 200 200%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22noise%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.8%22 numOctaves=%224%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23noise)%22/%3E%3C/svg%3E")' }}
    />
  </>
);
