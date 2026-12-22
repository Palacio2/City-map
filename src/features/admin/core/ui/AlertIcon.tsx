import { FaExclamationTriangle, FaInfoCircle, FaCheckCircle, FaExclamationCircle } from 'react-icons/fa';
import type { AlertType } from '../types/ui.types';

export const AlertIcon = ({ type, size = 'text-sm' }: { type: AlertType; size?: string }) => {
    switch (type) {
        case 'error': return <FaExclamationTriangle className={`text-danger ${size}`} />;
        case 'success': return <FaCheckCircle className={`text-success ${size}`} />;
        case 'warning': return <FaExclamationCircle className={`text-warning ${size}`} />;
        default: return <FaInfoCircle className={`text-primary ${size}`} />;
    }
};
