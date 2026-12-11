import mongoose, { Schema, models, model } from 'mongoose';

const opts = { timestamps: true };
const def = (name: string, schema: Schema) => (models[name] as mongoose.Model<any>) || model(name, schema);

export const Setting = def('Setting', new Schema({
  key: { type: String, unique: true, default: 'site' },
  gymName: String, tagline: String, phone: String, whatsapp: String, email: String,
  address: String, city: String, mapEmbedUrl: String, mapLink: String,
  hours: [String], holidays: String,
  social: { instagram: String, facebook: String, youtube: String },
  hero: { headline: String, subheadline: String, image: String },
  seo: { title: String, description: String, keywords: String, ogImage: String },
  pixel: { enabled: { type: Boolean, default: false }, pixelId: String },
  payment: { provider: String, enabled: { type: Boolean, default: false } },
  storageWarnPct: { type: Number, default: 80 },
}, opts));

export const Plan = def('Plan', new Schema({
  name: String, slug: String, durationKey: { type: String, enum: ['monthly', 'quarterly', 'half-yearly', 'yearly'] },
  durationMonths: Number, price: Number, originalPrice: Number, features: [String],
  popular: Boolean, active: { type: Boolean, default: true }, order: { type: Number, default: 0 },
}, opts));

export const Program = def('Program', new Schema({
  title: String, slug: { type: String, index: true }, category: String, summary: String, description: String,
  image: String, duration: String, level: String, active: { type: Boolean, default: true }, order: { type: Number, default: 0 },
}, opts));

export const Trainer = def('Trainer', new Schema({
  name: String, slug: { type: String, index: true }, role: String, specializations: [String], bio: String,
  experienceYears: Number, certifications: [String], image: String, instagram: String,
  active: { type: Boolean, default: true }, order: { type: Number, default: 0 },
}, opts));

export const Workout = def('Workout', new Schema({
  title: String, slug: { type: String, index: true }, level: String, goal: String, daysPerWeek: Number,
  durationWeeks: Number, summary: String, schedule: String, image: String, active: { type: Boolean, default: true },
}, opts));

export const ClassSession = def('ClassSession', new Schema({
  title: String, type: String, day: String, startTime: String, endTime: String, trainerName: String,
  capacity: Number, active: { type: Boolean, default: true },
}, opts));

export const Testimonial = def('Testimonial', new Schema({
  name: String, role: String, rating: { type: Number, default: 5 }, text: String, image: String,
  approved: { type: Boolean, default: true },
}, opts));

export const Gallery = def('Gallery', new Schema({
  title: String, kind: { type: String, enum: ['transformation', 'before-after'], default: 'transformation' },
  image: String, beforeImage: String, afterImage: String, description: String, durationWeeks: Number,
  active: { type: Boolean, default: true },
}, opts));

export const Blog = def('Blog', new Schema({
  title: String, slug: { type: String, index: true }, excerpt: String, content: String, coverImage: String,
  category: String, author: String, tags: [String], published: { type: Boolean, default: true },
  publishedAt: { type: Date, default: Date.now },
}, opts));

export const Faq = def('Faq', new Schema({
  question: String, answer: String, category: String, order: { type: Number, default: 0 },
  active: { type: Boolean, default: true },
}, opts));

export const PageDoc = def('PageDoc', new Schema({
  slug: { type: String, unique: true }, title: String, content: String, seoDescription: String,
  published: { type: Boolean, default: true },
}, opts));

export const Banner = def('Banner', new Schema({
  text: String, link: String, active: { type: Boolean, default: true },
}, opts));

export const Facility = def('Facility', new Schema({
  name: String, category: { type: String, enum: ['Facility', 'Equipment'], default: 'Facility' },
  description: String, image: String, active: { type: Boolean, default: true },
}, opts));

export const Booking = def('Booking', new Schema({
  kind: { type: String, enum: ['free-trial', 'gym-visit'], default: 'free-trial' },
  name: String, phone: String, email: String, preferredDate: String, preferredTime: String,
  program: String, message: String,
  status: { type: String, enum: ['New', 'Contacted', 'Confirmed', 'Completed', 'Cancelled'], default: 'New' },
  isDemo: { type: Boolean, default: false },
}, opts));

export const Enquiry = def('Enquiry', new Schema({
  name: String, phone: String, email: String, subject: String, message: String, source: String,
  status: { type: String, enum: ['New', 'In progress', 'Resolved'], default: 'New' },
  isDemo: { type: Boolean, default: false },
}, opts));

export const Member = def('Member', new Schema({
  name: String, email: String, phone: String, gender: String, dob: String, goal: String, healthNotes: String,
  planId: String, planName: String, price: Number, startDate: Date, endDate: Date,
  status: { type: String, enum: ['Pending', 'Active', 'Expired', 'Cancelled'], default: 'Pending', index: true },
  paymentStatus: { type: String, enum: ['Not configured', 'Unpaid', 'Paid'], default: 'Not configured' },
  notes: String, consent: Boolean, isDemo: { type: Boolean, default: false },
}, opts));

const ev = new Schema({
  type: { type: String, enum: ['pageview', 'click'], index: true }, path: String, label: String,
  visitorId: String, device: String, source: String, isDemo: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now, index: true },
});
export const AnalyticsEvent = def('AnalyticsEvent', ev);

export const AdminUser = def('AdminUser', new Schema({ email: { type: String, unique: true }, name: String, passwordHash: String }, opts));

export const modelMap: Record<string, mongoose.Model<any>> = {
  plans: Plan, programs: Program, trainers: Trainer, workouts: Workout, classes: ClassSession,
  testimonials: Testimonial, gallery: Gallery, blogs: Blog, faqs: Faq, pages: PageDoc, banners: Banner,
  facilities: Facility, bookings: Booking, enquiries: Enquiry,
};
