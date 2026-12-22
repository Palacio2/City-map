import type { DynamicDistrictConfig } from '@/shared/config/districtFields';
import type { TransformedDistrict } from '@/shared/types/district.types';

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

export interface ComparisonTableProps {
  readonly districts: TransformedDistrict[];
  readonly config: DynamicDistrictConfig | null;
}

export interface PdfReportTemplateProps extends ComparisonTableProps {
  readonly customData: ExportCustomData | null;
}
