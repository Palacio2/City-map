import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import type { TranslateFn } from '@/shared/types/i18n.types';
import FieldsManager from './FieldsManager';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => key,
    i18n: { language: 'uk' }
  })
}));

vi.mock('@/features/admin/core/hooks/useActionGuard', () => ({
  useActionGuard: vi.fn()
}));

vi.mock('../hooks/useFieldsManager', () => ({
  useFieldsManager: vi.fn()
}));

import { useActionGuard } from '@/features/admin/core/hooks/useActionGuard';
import { useFieldsManager } from '../hooks/useFieldsManager';
import { initialFieldForm } from '../utils/fieldForm';
import type { FieldRow } from '../types';

const mockGuard = (guard: { canDo: (action: string) => boolean }) =>
  vi.mocked(useActionGuard).mockReturnValue({ ...guard, isSuperAdmin: false });

describe('FieldsManager Access Control', () => {
  const baseFields = [
    { id: '1', field_code: 'population', admin_label: 'Population', source_type: 'osm', is_active: true }
  ] as FieldRow[];

  const mockHandleAddNew = vi.fn();
  const mockHandleEdit = vi.fn();
  const mockHandleDelete = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useFieldsManager).mockReturnValue({
      t: ((key: string) => key) as TranslateFn,
      fields: baseFields,
      groups: [],
      isModalOpen: false,
      setIsModalOpen: vi.fn(),
      isLoading: false,
      isEditing: false,
      formData: initialFieldForm,
      handleAddNew: mockHandleAddNew,
      handleEdit: mockHandleEdit,
      handleDelete: mockHandleDelete,
    } as Partial<ReturnType<typeof useFieldsManager>> as ReturnType<typeof useFieldsManager>);
  });

  it('should render add button when having fields.add permission', () => {
    mockGuard({
      canDo: (action: string) => action === 'fields.add'
    });

    render(<FieldsManager />);
    expect(screen.getByText('admin_fields.btn.add')).toBeInTheDocument();
  });

  it('should not render add button when missing fields.add permission', () => {
    mockGuard({
      canDo: () => false
    });

    render(<FieldsManager />);
    expect(screen.queryByText('admin_fields.btn.add')).not.toBeInTheDocument();
  });

  it('should render edit and delete buttons when having corresponding permissions', () => {
    mockGuard({
      canDo: (action: string) => action === 'fields.edit' || action === 'fields.delete'
    });

    render(<FieldsManager />);
    expect(screen.getByTitle('common.edit')).toBeInTheDocument();
    expect(screen.getByTitle('common.delete')).toBeInTheDocument();
  });

  it('should not render edit and delete buttons when missing permissions', () => {
    mockGuard({
      canDo: () => false
    });

    render(<FieldsManager />);
    expect(screen.queryByTitle('common.edit')).not.toBeInTheDocument();
    expect(screen.queryByTitle('common.delete')).not.toBeInTheDocument();
  });
});

