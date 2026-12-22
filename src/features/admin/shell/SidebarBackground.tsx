export function SidebarBackground() {
    return (
        <>
            <div className="absolute inset-0 pointer-events-none z-0">
                <svg className="w-full h-full stroke-sky-600/15 dark:stroke-sky-400/15 fill-sky-600/20 dark:fill-sky-400/20" xmlns="http://www.w3.org/2000/svg">
                    <defs>
                        <pattern id="spatial-matrix-pattern" width="48" height="48" patternUnits="userSpaceOnUse">
                            <path d="M 0 24 L 24 0 M 24 48 L 48 24" fill="none" strokeWidth="0.6" strokeDasharray="2 4" />
                            <path d="M 48 0 L 0 48" fill="none" strokeWidth="0.4" strokeOpacity="0.4" />
                            <circle cx="24" cy="24" r="1.25" />
                            <circle cx="0" cy="0" r="1" />
                            <circle cx="48" cy="48" r="1" />
                        </pattern>
                    </defs>
                    <rect width="100%" height="100%" fill="url(#spatial-matrix-pattern)" />
                </svg>
            </div>

            {/* М'який смарагдовий градієнт */}
            <div className="absolute -top-16 -left-16 w-44 h-44 bg-primary/10 rounded-full blur-3xl pointer-events-none z-0" />
        </>
    );
}
