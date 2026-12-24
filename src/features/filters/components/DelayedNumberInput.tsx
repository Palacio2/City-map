import { useEffect, useRef, useState, type InputHTMLAttributes } from 'react';

const DELAY_MS = 400;

interface DelayedNumberInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange' | 'onBlur' | 'onKeyDown' | 'type'> {
  readonly value: string;
  readonly onCommit: (value: string) => void;
}

/** Reports a number after a pause, Enter or leaving the field: "1500" is one search, not four. */
export function DelayedNumberInput({ value, onCommit, ...props }: DelayedNumberInputProps) {
  const [draft, setDraft] = useState<string | null>(null);
  const latest = useRef({ draft, onCommit });
  latest.current = { draft, onCommit };

  const commit = () => {
    if (latest.current.draft === null) return;
    latest.current.onCommit(latest.current.draft);
    setDraft(null);
  };

  useEffect(() => {
    if (draft === null) return;
    const timer = setTimeout(() => {
      latest.current.onCommit(draft);
      setDraft(null);
    }, DELAY_MS);
    return () => clearTimeout(timer);
  }, [draft]);

  return (
    <input
      {...props}
      type="number"
      min={0}
      value={draft ?? value}
      onChange={event => setDraft(event.target.value)}
      onBlur={commit}
      onKeyDown={event => { if (event.key === 'Enter') commit(); }}
    />
  );
}
