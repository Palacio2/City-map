import type { IconType } from 'react-icons';
import { FaCheckCircle } from 'react-icons/fa';
import type { StatusMessage } from '../types';

interface FormStatusProps {
  readonly message: StatusMessage;
  readonly errorIcon: IconType;
}

export const FormStatus = ({ message, errorIcon: ErrorIcon }: FormStatusProps) => {
  if (!message.text) return null;
  const isSuccess = message.type === 'success';

  return (
    <div
      className={`flex items-center gap-3 p-4 rounded-2xl font-medium text-[0.9rem] animate-slideDown ${isSuccess ? 'bg-success/10 text-success border border-success/20' : 'bg-danger/10 text-danger border border-danger/20'}`}
      role="alert"
    >
      {isSuccess ? <FaCheckCircle className="shrink-0 text-lg" /> : <ErrorIcon className="shrink-0 text-lg" />}
      <span>{message.text}</span>
    </div>
  );
};
