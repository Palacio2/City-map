/** Decorative radar grid behind the location form. */
export const LocationBackdrop = () => (
  <>
    <div className="fixed inset-0 pointer-events-none z-0 bg-body" />

    <div className="radar-scanner z-0" />

    <div 
      className="fixed inset-0 pointer-events-none z-0 opacity-20 dark:opacity-15"
      style={{
        backgroundImage: `
          linear-gradient(to right, var(--primary) 1px, transparent 1px),
          linear-gradient(to bottom, var(--primary) 1px, transparent 1px)
        `,
        backgroundSize: '48px 48px',
        WebkitMaskImage: 'radial-gradient(ellipse 100% 100% at 50% 50%, black 10%, transparent 70%)',
        maskImage: 'radial-gradient(ellipse 100% 100% at 50% 50%, black 10%, transparent 70%)',
      }}
    />

    <div 
      className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-primary z-0 shadow-[0_0_15px_var(--primary)] pointer-events-none" 
      style={{ animation: 'pulse-dot 2s ease-in-out infinite' }} 
    />

    <div className="fixed top-[30%] left-[35%] w-2 h-2 bg-primary rounded-full z-0 opacity-0 pointer-events-none" style={{ animation: 'radar-blip 6s infinite 1s' }} />
    <div className="fixed top-[65%] left-[60%] w-2.5 h-2.5 bg-primary rounded-full z-0 opacity-0 pointer-events-none" style={{ animation: 'radar-blip 8s infinite 3.5s' }} />
    <div className="fixed top-[45%] right-[25%] w-1.5 h-1.5 bg-primary rounded-full z-0 opacity-0 pointer-events-none" style={{ animation: 'radar-blip 5s infinite 0.5s' }} />
    <div className="fixed bottom-[25%] left-[20%] w-2 h-2 bg-primary rounded-full z-0 opacity-0 pointer-events-none" style={{ animation: 'radar-blip 7s infinite 5s' }} />
    <div className="fixed top-[20%] right-[40%] w-1.5 h-1.5 bg-primary rounded-full z-0 opacity-0 pointer-events-none" style={{ animation: 'radar-blip 6.5s infinite 2s' }} />
  </>
);
