'use client';
import { useState } from 'react';

/** Optimised remote image: Cloudinary/Unsplash get auto format + width; broken or missing images fall back to a tinted block. */
export function opt(src: string | undefined, w: number) {
  if (!src) return '';
  if (src.includes('res.cloudinary.com') && src.includes('/upload/') && !src.includes('/upload/f_auto')) return src.replace('/upload/', `/upload/f_auto,q_auto,w_${w}/`);
  if (src.includes('images.unsplash.com')) return src.split('?')[0] + `?auto=format&fit=crop&q=75&w=${w}`;
  return src;
}
export default function Img({ src, alt, className = '', w = 800, priority = false }: { src?: string; alt: string; className?: string; w?: number; priority?: boolean }) {
  const [bad, setBad] = useState(!src);
  return (
    <div className={`relative overflow-hidden bg-gradient-to-br from-accent/25 to-heat/20 ${className}`}>
      {!bad && <img src={opt(src, w)} alt={alt} loading={priority ? 'eager' : 'lazy'} decoding="async" onError={() => setBad(true)} className="absolute inset-0 h-full w-full object-cover" />}
    </div>
  );
}
