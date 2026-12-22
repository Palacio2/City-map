const ENTITIES: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' };

/** For strings that Leaflet inserts as raw HTML (tooltips, divIcon). */
export const escapeHtml = (text: string): string => text.replace(/[&<>'"]/g, char => ENTITIES[char]);
