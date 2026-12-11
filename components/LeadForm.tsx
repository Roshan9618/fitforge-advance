'use client';
import { useState } from 'react';

type Type = 'trial' | 'visit' | 'enquiry' | 'contact' | 'register';
interface Props { type: Type; plans?: { _id: string; name: string; price: number; durationKey: string }[]; programs?: string[]; defaultPlan?: string; defaultProgram?: string; source?: string; submitLabel?: string }

export default function LeadForm({ type, plans = [], programs = [], defaultPlan, defaultProgram, source, submitLabel }: Props) {
  const [state, setState] = useState<'idle' | 'sending' | 'done'>('idle');
  const [error, setError] = useState('');
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setState('sending'); setError('');
    const fd = new FormData(e.currentTarget);
    const body: any = Object.fromEntries(fd.entries());
    if (type === 'register') body.consent = fd.get('consent') === 'on';
    if (source) body.source = source;
    try {
      const r = await fetch('/api/forms/' + type, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error || 'Something went wrong');
      window.gymTrack?.('Lead', { content_name: type }); // no personal data is passed to Meta
      setState('done');
    } catch (err: any) { setError(err.message); setState('idle'); }
  }
  if (state === 'done') {
    const msg: Record<Type, string> = { trial: 'Your free trial request is in. We will call you to confirm the slot.', visit: 'Visit request received. We will confirm your slot shortly.', enquiry: 'Thanks. We will get back to you shortly.', contact: 'Message sent. We will reply as soon as we can.', register: 'Registration received. Your membership starts once our team approves it and you complete payment at the front desk.' };
    return <div role="status" className="card p-6"><p className="h-display text-2xl">Done</p><p className="mt-2 text-muted">{msg[type]}</p></div>;
  }
  const today = new Date().toISOString().slice(0, 10);
  return (
    <form onSubmit={submit} className="card space-y-4 p-5 md:p-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <div><label className="label" htmlFor="name">Full name</label><input className="input" id="name" name="name" required minLength={2} maxLength={80} autoComplete="name" /></div>
        <div><label className="label" htmlFor="phone">Phone</label><input className="input" id="phone" name="phone" type="tel" required autoComplete="tel" /></div>
        <div className={type === 'register' ? '' : 'sm:col-span-2'}><label className="label" htmlFor="email">Email (optional)</label><input className="input" id="email" name="email" type="email" autoComplete="email" /></div>
        {type === 'register' && <>
          <div><label className="label" htmlFor="plan">Membership plan</label>
            <select className="input" id="plan" name="planId" required defaultValue={defaultPlan || ''}><option value="" disabled>Choose a plan</option>{plans.map((p) => <option key={p._id} value={p._id}>{p.name} ({p.durationKey}) – ₹{p.price.toLocaleString('en-IN')}</option>)}</select></div>
          <div><label className="label" htmlFor="gender">Gender (optional)</label><select className="input" id="gender" name="gender" defaultValue=""><option value="">Prefer not to say</option><option>Female</option><option>Male</option><option>Other</option></select></div>
          <div><label className="label" htmlFor="dob">Date of birth (optional)</label><input className="input" id="dob" name="dob" type="date" max={today} /></div>
          <div className="sm:col-span-2"><label className="label" htmlFor="goal">Your goal</label><input className="input" id="goal" name="goal" maxLength={200} placeholder="Fat loss, strength, flexibility…" /></div>
          <div className="sm:col-span-2"><label className="label" htmlFor="health">Injuries or health conditions we should know about (optional)</label><textarea className="input" id="health" name="healthNotes" rows={3} maxLength={1000} /><p className="mt-1 text-xs text-muted">Only our trainers see this. It is never shared with advertising or analytics partners.</p></div>
        </>}
        {(type === 'trial' || type === 'visit') && <>
          <div><label className="label" htmlFor="date">Preferred date</label><input className="input" id="date" name="preferredDate" type="date" min={today} required={type === 'visit'} /></div>
          <div><label className="label" htmlFor="time">Preferred time</label><select className="input" id="time" name="preferredTime" defaultValue="Morning"><option>Early morning (5-8 am)</option><option>Morning (8-12)</option><option>Afternoon (12-4)</option><option>Evening (4-8 pm)</option><option>Night (8-10 pm)</option></select></div>
        </>}
        {type === 'trial' && <div className="sm:col-span-2"><label className="label" htmlFor="program">Interested in</label><select className="input" id="program" name="program" defaultValue={defaultProgram || ''}><option value="">Not sure yet</option>{programs.map((p) => <option key={p}>{p}</option>)}</select></div>}
        {(type === 'enquiry' || type === 'contact') && <div className="sm:col-span-2"><label className="label" htmlFor="subject">Subject</label><input className="input" id="subject" name="subject" maxLength={120} defaultValue={type === 'enquiry' && defaultPlan ? 'Membership enquiry: ' + defaultPlan : ''} /></div>}
        {type !== 'register' && <div className="sm:col-span-2"><label className="label" htmlFor="message">Message {type === 'contact' ? '' : '(optional)'}</label><textarea className="input" id="message" name="message" rows={3} maxLength={1000} required={type === 'contact'} /></div>}
      </div>
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
      {type === 'register' && <label className="flex items-start gap-2 text-sm"><input type="checkbox" name="consent" required className="mt-1" /><span>I agree to the <a href="/terms" className="underline" target="_blank">Terms</a> and <a href="/privacy-policy" className="underline" target="_blank">Privacy Policy</a>.</span></label>}
      {error && <p role="alert" className="text-sm font-medium text-red-600">{error}</p>}
      <button className="btn-primary w-full sm:w-auto" disabled={state === 'sending'}>{state === 'sending' ? 'Sending…' : submitLabel || { trial: 'Book my free trial', visit: 'Book my visit', enquiry: 'Send enquiry', contact: 'Send message', register: 'Submit registration' }[type]}</button>
    </form>
  );
}
