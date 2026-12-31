/** The picture as a data URL, or null when it cannot be read. */
export async function readAsDataUrl(url: string | null | undefined): Promise<string | null> {
  if (!url) return null;
  // Already read; the security headers of the site do not allow fetching such an address.
  if (url.startsWith('data:')) return url;
  try {
    const response = await fetch(url, { mode: 'cors' });
    if (!response.ok) return null;
    const blob = await response.blob();
    return await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(blob);
    });
  } catch { return null; }
}
