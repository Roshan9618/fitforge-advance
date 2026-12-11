import { Member, Plan } from './models';

export const MEMBER_STATUS = ['Pending', 'Active', 'Expired', 'Cancelled'];
export const addMonths = (d: Date, m: number) => { const x = new Date(d); x.setMonth(x.getMonth() + m); return x; };

/** Marks Active memberships whose end date has passed as Expired. Called when admin lists/dashboards load. */
export async function syncExpiry() {
  await Member.updateMany({ status: 'Active', endDate: { $lt: new Date() } }, { $set: { status: 'Expired' } });
}
/** When a member is activated and has no dates, start today and run for the plan duration. */
export async function applyActivation(data: any, existing?: any) {
  if (data.status === 'Active') {
    const start = data.startDate || existing?.startDate || new Date();
    data.startDate = start;
    if (!data.endDate && !existing?.endDate) {
      const planId = data.planId || existing?.planId;
      const plan = planId ? await Plan.findById(planId).lean<any>().catch(() => null) : null;
      data.endDate = addMonths(new Date(start), plan?.durationMonths || 1);
    }
  }
  return data;
}
