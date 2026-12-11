'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';

declare global { interface Window { fbq?: any; _fbq?: any; gymTrack?: (e: string, p?: Record<string, any>) => void } }
const ALLOWED_PARAMS = ['content_name', 'content_category', 'content_type'];

function loadPixel(id: string) {
  const w = window;
  if (w.fbq) return;
  const n: any = (w.fbq = function (...a: any[]) { n.callMethod ? n.callMethod.apply(n, a) : n.queue.push(a); });
  if (!w._fbq) w._fbq = n;
  n.push = n; n.loaded = true; n.version = '2.0'; n.queue = [];
  const s = document.createElement('script');
  s.async = true; s.src = 'https://connect.facebook.net/en_US/fbevents.js';
  document.head.appendChild(s);
  w.fbq('set', 'autoConfig', false, id); // stops Meta from scraping button text / form fields automatically
  w.fbq('init', id);
}

export default function Analytics({ pixelId, pixelEnabled }: { pixelId?: string; pixelEnabled: boolean }) {
  const path = usePathname();
  const [consent, setConsent] = useState<'granted' | 'denied' | null | undefined>(undefined);
  const [pixelReady, setPixelReady] = useState(false);
  const lastPath = useRef('');
  const sent = useRef<Set<string>>(new Set());
  const queue = useRef<[string, Record<string, any>][]>([]);
  const vidRef = useRef('anon');

  useEffect(() => { try { setConsent((localStorage.getItem('consent') as any) || null); } catch { setConsent(null); } }, []);

  // first-party anonymous analytics (persistent id only after consent)
  useEffect(() => {
    if (consent === undefined) return;
    try {
      const s = consent === 'granted' ? localStorage : sessionStorage;
      let v = s.getItem('vid');
      if (!v) { v = crypto.randomUUID(); s.setItem('vid', v); }
      vidRef.current = v;
    } catch {}
  }, [consent]);

  const send = useCallback((body: object) => {
    try {
      const data = JSON.stringify({ ...body, vid: vidRef.current });
      navigator.sendBeacon ? navigator.sendBeacon('/api/track', new Blob([data], { type: 'text/plain' })) : fetch('/api/track', { method: 'POST', body: data, keepalive: true });
    } catch {}
  }, []);

  const pixel = useCallback((event: string, params: Record<string, any> = {}) => {
    const clean: Record<string, string> = {};
    ALLOWED_PARAMS.forEach((k) => params[k] && (clean[k] = String(params[k]).slice(0, 60))); // never forward form data
    const key = event + '|' + location.pathname + '|' + (clean.content_name || '');
    if (sent.current.has(key)) return; // dedupe
    if (!window.fbq || !pixelReadyRef.current) { queue.current.push([event, params]); return; }
    sent.current.add(key);
    window.fbq('track', event, clean, { eventID: key + '|' + Date.now().toString(36) });
  }, []);
  const pixelReadyRef = useRef(false);

  useEffect(() => {
    if (consent === 'granted' && pixelEnabled && pixelId && /^\d{6,20}$/.test(pixelId)) {
      loadPixel(pixelId); pixelReadyRef.current = true; setPixelReady(true);
      const q = queue.current.splice(0); q.forEach(([e, p]) => pixel(e, p));
    }
  }, [consent, pixelEnabled, pixelId, pixel]);

  useEffect(() => { window.gymTrack = pixel; }, [pixel]);

  useEffect(() => {
    if (consent === undefined || lastPath.current === path) return;
    lastPath.current = path;
    send({ type: 'pageview', path, ref: document.referrer });
  }, [path, consent, send]);

  useEffect(() => { if (pixelReady) pixel('PageView'); }, [path, pixelReady, pixel]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const el = (e.target as Element)?.closest?.('[data-track],button,a') as HTMLElement | null;
      if (!el) return;
      const label = el.dataset.track || (el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 60) || el.getAttribute('aria-label') || 'unnamed';
      send({ type: 'click', path: location.pathname, label });
      if (el.dataset.pixel) pixel(el.dataset.pixel, { content_name: el.dataset.track || label });
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, [send, pixel]);

  const choose = (v: 'granted' | 'denied') => { try { localStorage.setItem('consent', v); } catch {} setConsent(v); };
  if (consent !== null) return null;
  return (
    <div role="dialog" aria-label="Cookie consent" className="fixed inset-x-3 bottom-3 z-50 mx-auto max-w-xl rounded-lg border border-line bg-card p-4 shadow-xl">
      <p className="text-sm text-muted">We use anonymous analytics to improve this site{pixelEnabled ? ' and, with your permission, Meta Pixel to measure our ads' : ''}. We never share your name, phone number, email or health details with advertising partners. See our <a className="underline" href="/privacy-policy">Privacy Policy</a>.</p>
      <div className="mt-3 flex gap-2">
        <button className="btn-primary btn-sm" onClick={() => choose('granted')}>Accept</button>
        <button className="btn-ghost btn-sm" onClick={() => choose('denied')}>Decline</button>
      </div>
    </div>
  );
}
