import { connectDB } from '@/lib/db';
import { api, requireAdmin } from '@/lib/auth';
import { AnalyticsEvent, Booking, Enquiry, Member } from '@/lib/models';
import { syncExpiry } from '@/lib/members';

const day = (d: Date) => d.toISOString().slice(0, 10);

export const GET = api(async (req: Request) => {
  await requireAdmin();
  await connectDB();
  await syncExpiry();
  const u = new URL(req.url);
  const range = Math.min(365, Math.max(7, Number(u.searchParams.get('range')) || 30));
  const demo = u.searchParams.get('demo') !== '0';
  const dm = demo ? {} : { isDemo: { $ne: true } };
  const since = new Date(Date.now() - range * 864e5);
  const ev = { ...dm, createdAt: { $gte: since } };
  const pv = { ...ev, type: 'pageview' };

  const bySeries = (fmt: string, from: Date) => AnalyticsEvent.aggregate([
    { $match: { ...dm, type: 'pageview', createdAt: { $gte: from } } },
    { $group: { _id: { $dateToString: { format: fmt, date: '$createdAt' } }, views: { $sum: 1 }, v: { $addToSet: '$visitorId' } } },
    { $project: { views: 1, visitors: { $size: '$v' } } }, { $sort: { _id: 1 } },
  ]);
  const top = (match: any, field: string, n = 8) => AnalyticsEvent.aggregate([{ $match: match }, { $group: { _id: '$' + field, count: { $sum: 1 } } }, { $sort: { count: -1 } }, { $limit: n }]);
  const monthly = (M: any, match: any) => M.aggregate([{ $match: { ...dm, ...match, createdAt: { $gte: new Date(Date.now() - 365 * 864e5) } } }, { $group: { _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } }, count: { $sum: 1 } } }, { $sort: { _id: 1 } }]);

  const [visitorIds, pageViews, clicks, daily, weekly, monthlyV, topPages, topClicks, devices, sources, memberTrend, trialTrend, planPop,
    enquiries, membershipEnquiries, members, active, expired, pending, trialsNew, trialsAll, appointments, recentM, recentB, recentE, demoCount] = await Promise.all([
    AnalyticsEvent.distinct('visitorId', pv), AnalyticsEvent.countDocuments(pv), AnalyticsEvent.countDocuments({ ...ev, type: 'click' }),
    bySeries('%Y-%m-%d', since), bySeries('%G-W%V', new Date(Date.now() - 84 * 864e5)), bySeries('%Y-%m', new Date(Date.now() - 365 * 864e5)),
    top(pv, 'path'), top({ ...ev, type: 'click' }, 'label'), top(pv, 'device', 5), top(pv, 'source', 8),
    monthly(Member, {}), monthly(Booking, { kind: 'free-trial' }),
    Member.aggregate([{ $match: dm }, { $group: { _id: '$planName', count: { $sum: 1 } } }, { $sort: { count: -1 } }]),
    Enquiry.countDocuments(dm), Enquiry.countDocuments({ ...dm, source: /membership|plan/i }), Member.countDocuments(dm), Member.countDocuments({ ...dm, status: 'Active' }),
    Member.countDocuments({ ...dm, status: 'Expired' }), Member.countDocuments({ ...dm, status: 'Pending' }),
    Booking.countDocuments({ ...dm, kind: 'free-trial', status: 'New' }), Booking.countDocuments({ ...dm, kind: 'free-trial' }), Booking.countDocuments({ ...dm, kind: 'gym-visit' }),
    Member.find(dm).sort({ createdAt: -1 }).limit(6).lean<any[]>(), Booking.find(dm).sort({ createdAt: -1 }).limit(6).lean<any[]>(), Enquiry.find(dm).sort({ createdAt: -1 }).limit(6).lean<any[]>(),
    Promise.all([AnalyticsEvent.countDocuments({ isDemo: true }), Member.countDocuments({ isDemo: true }), Booking.countDocuments({ isDemo: true })]),
  ]);

  const map = new Map(daily.map((d: any) => [d._id, d]));
  const dailyFilled = Array.from({ length: range }, (_, i) => { const k = day(new Date(Date.now() - (range - 1 - i) * 864e5)); const r: any = map.get(k); return { label: k.slice(5), views: r?.views || 0, visitors: r?.visitors || 0 }; });
  const fmt = (a: any[]) => a.map((x) => ({ label: x._id || 'Unknown', count: x.count }));
  const recent = [
    ...recentM.map((m) => ({ type: 'Member', text: `${m.name} registered for ${m.planName || 'a plan'} (${m.status})`, at: m.createdAt })),
    ...recentB.map((b) => ({ type: b.kind === 'free-trial' ? 'Trial' : 'Visit', text: `${b.name} requested a ${b.kind === 'free-trial' ? 'free trial' : 'gym visit'}${b.preferredDate ? ' for ' + b.preferredDate : ''}`, at: b.createdAt })),
    ...recentE.map((e) => ({ type: 'Enquiry', text: `${e.name}: ${e.subject || 'General enquiry'}`, at: e.createdAt })),
  ].sort((a, b) => +new Date(b.at) - +new Date(a.at)).slice(0, 10);

  return Response.json({
    range, includesDemo: demo, demoRecords: { analytics: demoCount[0], members: demoCount[1], bookings: demoCount[2] },
    totals: { visitors: visitorIds.length, pageViews, clicks, enquiries, membershipEnquiries, members, active, expired, pending, trialsNew, trialsAll, appointments },
    daily: dailyFilled, weekly: weekly.map((w: any) => ({ label: w._id, views: w.views, visitors: w.visitors })), monthly: monthlyV.map((w: any) => ({ label: w._id, views: w.views, visitors: w.visitors })),
    memberTrend: fmt(memberTrend), trialTrend: fmt(trialTrend), planPopularity: fmt(planPop), topPages: fmt(topPages), topClicks: fmt(topClicks), devices: fmt(devices), sources: fmt(sources), recent,
  });
});
