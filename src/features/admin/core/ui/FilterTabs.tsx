interface FilterTabsProps<Id extends string> {
    options: { id: Id; label: string; count?: number }[];
    value: string;
    onChange: (id: Id) => void;
}

/** One choice out of a few; the buttons wrap on a narrow screen, so none is hidden. */
export function FilterTabs<Id extends string>({ options, value, onChange }: FilterTabsProps<Id>) {
    return (
        <div className="flex flex-wrap items-center gap-1.5">
            {options.map(({ id, label, count }) => {
                const isActive = value === id;
                return (
                    <button
                        key={id}
                        type="button"
                        aria-pressed={isActive}
                        onClick={() => onChange(id)}
                        className={`h-9 px-3.5 inline-flex items-center gap-1.5 rounded-xl border text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                            isActive
                                ? 'bg-primary border-primary text-onAccent'
                                : 'bg-surface border-border text-textMuted hover:text-textMain hover:bg-hover'
                        }`}
                    >
                        <span>{label}</span>
                        {count !== undefined && <span className={`text-xs tabular-nums ${isActive ? '' : 'opacity-70'}`}>{count}</span>}
                    </button>
                );
            })}
        </div>
    );
}
