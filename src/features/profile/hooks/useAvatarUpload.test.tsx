import type { ChangeEvent, ReactNode } from 'react';
import { act, renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider, useQuery } from '@tanstack/react-query';
import { beforeEach, expect, it, vi } from 'vitest';
import { useAvatarUpload } from './useAvatarUpload';

const api = vi.hoisted(() => ({
  getSignedAvatarUrl: vi.fn(), uploadAvatarFile: vi.fn(), removeAvatarFile: vi.fn(), updateUserAvatarUrl: vi.fn(),
}));
vi.mock('../api/storageApi', () => api);
vi.mock('react-i18next', () => ({ useTranslation: () => ({ t: (key: string) => key }) }));

beforeEach(() => {
  vi.clearAllMocks();
  api.getSignedAvatarUrl.mockImplementation(async (path: string) => 'signed:' + path);
  api.uploadAvatarFile.mockResolvedValue('');
  api.removeAvatarFile.mockResolvedValue(true);
  api.updateUserAvatarUrl.mockResolvedValue(true);
});

const pick = (file: File) => ({ target: { files: [file], value: 'x' } }) as unknown as ChangeEvent<HTMLInputElement>;
const png = new File(['x'], 'photo', { type: 'image/png' });

const mount = () => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const wrapper = ({ children }: { children: ReactNode }) => <QueryClientProvider client={client}>{children}</QueryClientProvider>;
  let savedPath = 'uid/old.png';
  api.updateUserAvatarUrl.mockImplementation(async (path: string) => { savedPath = path; return true; });
  return renderHook(() => {
    const { data } = useQuery({ queryKey: ['userProfile'], queryFn: async () => savedPath, staleTime: Infinity });
    return useAvatarUpload('uid', data ?? null);
  }, { wrapper });
};

it('shows the new picture after an upload without a page reload', async () => {
  const { result } = mount();
  await waitFor(() => expect(result.current.signedUrl).toBe('signed:uid/old.png'));
  act(() => result.current.handleFileChange(pick(png)));
  await waitFor(() => expect(result.current.signedUrl).toMatch(/^signed:uid\/\d+\.png$/));
  expect(api.removeAvatarFile).toHaveBeenCalledExactlyOnceWith('uid/old.png');
});

it.each([
  ['type', new File(['x'], 'a.gif', { type: 'image/gif' })],
  ['size', new File([new Uint8Array(5 * 1024 * 1024 + 1)], 'a.png', { type: 'image/png' })],
])('rejects a file of unsupported %s with a translated message', async (_reason, file) => {
  const { result } = mount();
  act(() => result.current.handleFileChange(pick(file)));
  await waitFor(() => expect(result.current.error).toBe('profile.edit_page.errors.avatar_load_error'));
  expect(api.uploadAvatarFile).not.toHaveBeenCalled();
});

it('removes the uploaded file when the profile cannot be updated', async () => {
  const { result } = mount();
  await waitFor(() => expect(result.current.signedUrl).toBe('signed:uid/old.png'));
  api.updateUserAvatarUrl.mockRejectedValue(new Error('row rejected'));
  act(() => result.current.handleFileChange(pick(png)));
  await waitFor(() => expect(result.current.error).toBe('profile.edit_page.errors.avatar_load_error'));
  expect(api.removeAvatarFile).toHaveBeenCalledExactlyOnceWith(expect.stringMatching(/^uid\/\d+\.png$/));
});
