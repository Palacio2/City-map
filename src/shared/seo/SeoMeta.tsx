import { useEffect } from 'react';
import { addPageTexts, type PageTexts } from './head';

export default function SeoMeta({ title, description }: PageTexts) {
  useEffect(() => addPageTexts({ title, description }), [title, description]);
  return null;
}
