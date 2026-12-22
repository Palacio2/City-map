import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { DynamicFormRenderer } from './DynamicFormRenderer';

vi.mock('react-i18next', () => ({ useTranslation: () => ({ t: (key: string) => key }) }));
afterEach(cleanup);

it('lets the admin clear a yes/no field instead of turning it into "no"', () => {
    const onChange = vi.fn();
    render(
        <DynamicFormRenderer
            fieldsConfig={[{ id: '1', key: 'has_metro', label: 'Metro', type: 'boolean', ui_component: 'select', is_visible_form: true }]}
            formData={{ has_metro: true }}
            onChange={onChange}
        />
    );
    const select = screen.getByRole('combobox', { name: 'Metro' });
    fireEvent.change(select, { target: { value: '' } });
    expect(onChange).toHaveBeenLastCalledWith('has_metro', null);
    fireEvent.change(select, { target: { value: 'false' } });
    expect(onChange).toHaveBeenLastCalledWith('has_metro', false);
});
