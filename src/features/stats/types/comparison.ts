import type { DynamicDistrictConfig } from '@/shared/config/districtFields';
import type { ExportCustomData } from '@/features/reportBrand/types';
import type { TransformedDistrict } from '@/shared/types/district.types';

export interface ComparisonTableProps {
  readonly districts: TransformedDistrict[];
  readonly config: DynamicDistrictConfig | null;
}

export interface PdfReportTemplateProps extends ComparisonTableProps {
  readonly customData: ExportCustomData | null;
}
