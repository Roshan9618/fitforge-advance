import { Field } from './resources';
const f = (name: string, label: string, type: Field['type'] = 'text', extra: Partial<Field> = {}): Field => ({ name, label, type, ...extra });
export const memberFields: Field[] = [
  f('name', 'Full name', 'text', { required: true }), f('phone', 'Phone', 'text', { required: true }), f('email', 'Email'),
  f('gender', 'Gender', 'select', { options: ['', 'Female', 'Male', 'Other'] }), f('dob', 'Date of birth (YYYY-MM-DD)'),
  f('goal', 'Fitness goal'), f('planName', 'Plan name'), f('planId', 'Plan ID'), f('price', 'Price (₹)', 'number'),
  f('startDate', 'Start date', 'date'), f('endDate', 'Expiry date', 'date'),
  f('status', 'Status', 'select', { options: ['Pending', 'Active', 'Expired', 'Cancelled'] }),
  f('paymentStatus', 'Payment status', 'select', { options: ['Not configured', 'Unpaid', 'Paid'] }),
  f('healthNotes', 'Health notes (private, never shared)', 'textarea'), f('notes', 'Admin notes', 'textarea'),
];
