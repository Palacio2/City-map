/** What a realtor adds to a report: the agency, its contacts and a note for this client. */
export interface ExportCustomData {
  agencyName: string;
  phone: string;
  website: string;
  comments: string;
  logo: string | null;
}

export interface ExportProfileData {
  agencyName: string;
  phone: string;
  logoUrl: string | null;
}

export interface ExportSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (data: ExportCustomData) => void;
}
