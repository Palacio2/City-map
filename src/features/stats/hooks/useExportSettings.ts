import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { useQuery } from '@tanstack/react-query';
import { fetchExportProfile, LOGO_URL_TTL_SECONDS } from '../api/exportSettingsApi';
import type { ExportCustomData, ExportSettingsModalProps } from '../types/comparison';
import { loadExportSettings, mergeProfileSettings, saveExportSettings } from '../utils/exportSettings';

export function useExportSettings({ isOpen, onConfirm }: Pick<ExportSettingsModalProps, 'isOpen' | 'onConfirm'>) {
  const [formData, setFormData] = useState<ExportCustomData>(loadExportSettings);
  const { data: profile, isLoading } = useQuery({
    queryKey: ['exportSettingsData'],
    queryFn: fetchExportProfile,
    enabled: isOpen,
    // Renew the signed logo URL well before it expires.
    staleTime: LOGO_URL_TTL_SECONDS * 1000 / 2,
  });

  useEffect(() => {
    if (profile) setFormData(prev => mergeProfileSettings(prev, profile));
  }, [profile]);

  const setField = (field: 'agencyName' | 'phone' | 'website' | 'comments', value: string) =>
    setFormData(prev => ({ ...prev, [field]: value }));

  const removeLogo = () => setFormData(prev => ({ ...prev, logo: null }));

  const handleLogoUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    // Allow choosing the same file again after its logo was removed.
    e.target.value = '';
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const logo = reader.result;
      if (typeof logo === 'string') setFormData(prev => ({ ...prev, logo }));
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    saveExportSettings(formData);
    onConfirm(formData);
  };

  return { formData, isLoading, setField, removeLogo, handleLogoUpload, handleSubmit };
}
