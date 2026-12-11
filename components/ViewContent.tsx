'use client';
import { useEffect } from 'react';
export default function ViewContent({ name, category }: { name: string; category?: string }) {
  useEffect(() => { window.gymTrack?.('ViewContent', { content_name: name, content_category: category }); }, [name, category]);
  return null;
}
