export interface RodoModalProps {
  readonly onAccept: () => Promise<void> | void;
  readonly onDecline: () => void;
}

export interface UseUserConsentReturn {
  showRodoModal: boolean;
  authReady: boolean;
  hasConsent: boolean;
  handleAcceptRodo: () => Promise<void>;
  handleDeclineRodo: () => Promise<void>;
}
