import type { Settings } from '@/lib/data';
export default function FloatingContact({ s }: { s: Settings }) {
  const wa = s.whatsapp?.replace(/\D/g, '');
  if (!wa && !s.phone) return null;
  return (
    <div className="fixed bottom-4 right-4 z-30 flex flex-col gap-2">
      {wa && <a href={`https://wa.me/${wa}?text=${encodeURIComponent('Hi, I would like to know more about ' + s.gymName)}`} target="_blank" rel="noopener noreferrer" className="btn bg-[#1faa59] text-white shadow-lg hover:opacity-90" data-track="floating-whatsapp" data-pixel="Contact">WhatsApp</a>}
      {s.phone && <a href={`tel:${s.phone.replace(/\s/g, '')}`} className="btn-primary shadow-lg" data-track="floating-call" data-pixel="Contact">Call now</a>}
    </div>
  );
}
