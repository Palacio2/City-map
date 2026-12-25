import React, { ReactNode, useContext, useId } from 'react';
import { FieldLabelContext } from '@/shared/ui/fieldLabel';

export interface FormGroupProps {
    label?: React.ReactNode;
    children: ReactNode;
    className?: string;
}

export const FormGroup: React.FC<FormGroupProps> = ({ label, children, className = '' }) => {
    const labelId = useId();
    return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
        {label && <span id={labelId} className="text-sm font-semibold text-textMuted select-none">{label}</span>}
        <FieldLabelContext.Provider value={label ? labelId : undefined}>{children}</FieldLabelContext.Provider>
    </div>
    );
};

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(({ className = '', ...props }, ref) => {
    const labelId = useContext(FieldLabelContext);
    return (
        <input
            aria-labelledby={props['aria-label'] || props.id ? undefined : labelId}
            ref={ref}
            className={`px-3.5 py-2 rounded-xl border border-border shadow-xs outline-hidden bg-surface text-textMain w-full transition-all text-sm font-medium hover:border-textMuted/50 focus:border-primary focus:ring-2 focus:ring-primary/20 placeholder:text-textMuted/60 ${className}`}
            {...props}
        />
    );
});

Input.displayName = 'Input';