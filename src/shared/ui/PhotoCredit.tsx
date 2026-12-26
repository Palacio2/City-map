import { useTranslation } from 'react-i18next';
import type { PhotoCredit as Credit } from '@/shared/types/district.types';

interface PhotoCreditProps {
  readonly credit?: Credit | null;
  readonly className?: string;
}

/** The author and licence that a free photo has to be shown with. */
export const PhotoCredit = ({ credit, className = '' }: PhotoCreditProps) => {
  const { t } = useTranslation('db');
  if (!credit) return null;
  const { author, license, licenseUrl, sourceUrl } = credit;
  const link = (text: string, url: string | null) => url
    ? <a href={url} target="_blank" rel="noopener noreferrer" className="text-inherit underline underline-offset-2">{text}</a>
    : text;
  return (
    <p className={`m-0 text-[11px] sm:text-xs ${className}`}>
      {t('district.photo.author')}: {link(author, sourceUrl)}{license && <>, {link(license, licenseUrl)}</>}
    </p>
  );
};
