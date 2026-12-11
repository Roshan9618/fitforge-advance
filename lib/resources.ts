// Single source of truth for admin CRUD forms + server-side field whitelisting.
export type FieldType = 'text' | 'textarea' | 'number' | 'boolean' | 'select' | 'image' | 'list' | 'date';
export interface Field { name: string; label: string; type: FieldType; options?: string[]; required?: boolean; help?: string }
export interface Resource { label: string; fields: Field[]; columns: string[]; sort: Record<string, 1 | -1>; slugFrom?: string; search: string[] }

const f = (name: string, label: string, type: FieldType = 'text', extra: Partial<Field> = {}): Field => ({ name, label, type, ...extra });
const active = f('active', 'Active (visible on site)', 'boolean');
const order = f('order', 'Display order', 'number');
const levels = ['Beginner', 'Intermediate', 'Advanced', 'All levels'];

export const resources: Record<string, Resource> = {
  plans: { label: 'Membership plans', search: ['name'], sort: { order: 1 }, columns: ['name', 'durationKey', 'price', 'active'], fields: [
    f('name', 'Plan name', 'text', { required: true }), f('durationKey', 'Duration', 'select', { options: ['monthly', 'quarterly', 'half-yearly', 'yearly'], required: true }),
    f('durationMonths', 'Duration (months)', 'number', { required: true }), f('price', 'Price (₹)', 'number', { required: true }), f('originalPrice', 'Original price (₹, optional)', 'number'),
    f('features', 'Features (comma separated)', 'list'), f('popular', 'Mark as most popular', 'boolean'), active, order] },
  programs: { label: 'Programs', search: ['title', 'category'], slugFrom: 'title', sort: { order: 1 }, columns: ['title', 'category', 'level', 'active'], fields: [
    f('title', 'Title', 'text', { required: true }), f('category', 'Category', 'select', { options: ['Strength', 'Cardio', 'HIIT', 'Yoga', 'Personal Training', 'Group', 'Mobility'], required: true }),
    f('summary', 'Short summary', 'textarea'), f('description', 'Full description', 'textarea'), f('image', 'Image', 'image'),
    f('duration', 'Session duration (e.g. 60 min)'), f('level', 'Level', 'select', { options: levels }), active, order] },
  trainers: { label: 'Trainers', search: ['name', 'role'], slugFrom: 'name', sort: { order: 1 }, columns: ['name', 'role', 'experienceYears', 'active'], fields: [
    f('name', 'Name', 'text', { required: true }), f('role', 'Role / title'), f('specializations', 'Specializations (comma separated)', 'list'), f('bio', 'Bio', 'textarea'),
    f('experienceYears', 'Years of experience', 'number'), f('certifications', 'Certifications (comma separated)', 'list'), f('image', 'Photo', 'image'), f('instagram', 'Instagram URL'), active, order] },
  workouts: { label: 'Workout plans', search: ['title', 'goal'], slugFrom: 'title', sort: { createdAt: -1 }, columns: ['title', 'level', 'goal', 'active'], fields: [
    f('title', 'Title', 'text', { required: true }), f('level', 'Level', 'select', { options: levels }), f('goal', 'Goal (e.g. Fat loss)'),
    f('daysPerWeek', 'Days per week', 'number'), f('durationWeeks', 'Duration (weeks)', 'number'), f('summary', 'Summary', 'textarea'),
    f('schedule', 'Weekly schedule (one line per day)', 'textarea'), f('image', 'Image', 'image'), active] },
  classes: { label: 'Class schedule', search: ['title', 'trainerName'], sort: { day: 1, startTime: 1 }, columns: ['title', 'type', 'day', 'startTime', 'active'], fields: [
    f('title', 'Class name', 'text', { required: true }), f('type', 'Type', 'select', { options: ['Yoga', 'HIIT', 'Strength', 'Cardio', 'Zumba', 'Mobility', 'Group'] }),
    f('day', 'Day', 'select', { options: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'], required: true }),
    f('startTime', 'Start time (HH:MM, 24h)', 'text', { required: true }), f('endTime', 'End time (HH:MM, 24h)', 'text', { required: true }),
    f('trainerName', 'Trainer'), f('capacity', 'Capacity', 'number'), active] },
  testimonials: { label: 'Testimonials', search: ['name'], sort: { createdAt: -1 }, columns: ['name', 'rating', 'approved'], fields: [
    f('name', 'Name', 'text', { required: true }), f('role', 'Role / membership'), f('rating', 'Rating (1-5)', 'number'), f('text', 'Review', 'textarea', { required: true }),
    f('image', 'Photo', 'image'), f('approved', 'Approved (visible)', 'boolean')] },
  gallery: { label: 'Transformation gallery', search: ['title'], sort: { createdAt: -1 }, columns: ['title', 'kind', 'durationWeeks', 'active'], fields: [
    f('title', 'Title', 'text', { required: true }), f('kind', 'Gallery', 'select', { options: ['transformation', 'before-after'], required: true }),
    f('image', 'Main image (transformation)', 'image'), f('beforeImage', 'Before image', 'image'), f('afterImage', 'After image', 'image'),
    f('description', 'Story', 'textarea'), f('durationWeeks', 'Duration (weeks)', 'number'), active] },
  blogs: { label: 'Blog posts', search: ['title', 'category'], slugFrom: 'title', sort: { publishedAt: -1 }, columns: ['title', 'category', 'published', 'publishedAt'], fields: [
    f('title', 'Title', 'text', { required: true }), f('excerpt', 'Excerpt', 'textarea'), f('content', 'Content (blank line = new paragraph, "## " = heading)', 'textarea', { required: true }),
    f('coverImage', 'Cover image', 'image'), f('category', 'Category'), f('author', 'Author'), f('tags', 'Tags (comma separated)', 'list'), f('published', 'Published', 'boolean'), f('publishedAt', 'Publish date', 'date')] },
  faqs: { label: 'FAQs', search: ['question'], sort: { order: 1 }, columns: ['question', 'category', 'active'], fields: [
    f('question', 'Question', 'text', { required: true }), f('answer', 'Answer', 'textarea', { required: true }), f('category', 'Category'), order, active] },
  pages: { label: 'Website pages', search: ['title', 'slug'], sort: { slug: 1 }, columns: ['slug', 'title', 'published'], fields: [
    f('slug', 'Slug (about, our-gym, privacy-policy, terms)', 'text', { required: true }), f('title', 'Title', 'text', { required: true }),
    f('content', 'Content (blank line = new paragraph, "## " = heading)', 'textarea', { required: true }), f('seoDescription', 'SEO description', 'textarea'), f('published', 'Published', 'boolean')] },
  banners: { label: 'Announcement banners', search: ['text'], sort: { createdAt: -1 }, columns: ['text', 'link', 'active'], fields: [
    f('text', 'Banner text', 'text', { required: true }), f('link', 'Link (optional)'), active] },
  facilities: { label: 'Facilities & equipment', search: ['name'], sort: { category: 1, name: 1 }, columns: ['name', 'category', 'active'], fields: [
    f('name', 'Name', 'text', { required: true }), f('category', 'Type', 'select', { options: ['Facility', 'Equipment'] }), f('description', 'Description', 'textarea'), f('image', 'Image', 'image'), active] },
  bookings: { label: 'Trial & visit bookings', search: ['name', 'phone', 'email'], sort: { createdAt: -1 }, columns: ['name', 'kind', 'preferredDate', 'phone', 'status'], fields: [
    f('name', 'Name', 'text', { required: true }), f('kind', 'Type', 'select', { options: ['free-trial', 'gym-visit'] }), f('phone', 'Phone', 'text', { required: true }), f('email', 'Email'),
    f('preferredDate', 'Preferred date'), f('preferredTime', 'Preferred time'), f('program', 'Interested in'), f('message', 'Message', 'textarea'),
    f('status', 'Status', 'select', { options: ['New', 'Contacted', 'Confirmed', 'Completed', 'Cancelled'] })] },
  enquiries: { label: 'Customer enquiries', search: ['name', 'phone', 'email', 'subject'], sort: { createdAt: -1 }, columns: ['name', 'subject', 'phone', 'status'], fields: [
    f('name', 'Name', 'text', { required: true }), f('phone', 'Phone'), f('email', 'Email'), f('subject', 'Subject'), f('message', 'Message', 'textarea'),
    f('source', 'Source'), f('status', 'Status', 'select', { options: ['New', 'In progress', 'Resolved'] })] },
};

export const settingFields: { section: string; fields: Field[] }[] = [
  { section: 'Gym details', fields: [f('gymName', 'Gym name', 'text', { required: true }), f('tagline', 'Tagline'), f('phone', 'Phone (with country code)'), f('whatsapp', 'WhatsApp number (digits only, with country code)'), f('email', 'Email'),
    f('address', 'Address', 'textarea'), f('city', 'City'), f('mapEmbedUrl', 'Google Maps embed URL (src of the iframe)'), f('mapLink', 'Google Maps link'),
    f('hours', 'Opening hours (one line each)', 'textarea'), f('holidays', 'Holiday information', 'textarea'),
    f('social.instagram', 'Instagram URL'), f('social.facebook', 'Facebook URL'), f('social.youtube', 'YouTube URL')] },
  { section: 'Home page hero', fields: [f('hero.headline', 'Headline'), f('hero.subheadline', 'Sub-headline', 'textarea'), f('hero.image', 'Hero image', 'image')] },
  { section: 'SEO', fields: [f('seo.title', 'Default title'), f('seo.description', 'Default description', 'textarea'), f('seo.keywords', 'Keywords (comma separated)'), f('seo.ogImage', 'Open Graph image', 'image')] },
  { section: 'Meta Pixel', fields: [f('pixel.enabled', 'Enable Meta Pixel', 'boolean'), f('pixel.pixelId', 'Pixel ID (digits only)', 'text', { help: 'Loads only after the visitor accepts cookies. No names, phone numbers, emails or health data are ever sent.' })] },
  { section: 'Payments', fields: [f('payment.provider', 'Payment provider (configurable)', 'select', { options: ['', 'razorpay', 'stripe', 'other'] }), f('payment.enabled', 'Payments enabled', 'boolean', { help: 'Stays inactive unless PAYMENT_KEY_ID / PAYMENT_KEY_SECRET are set on the server.' })] },
  { section: 'Storage alerts', fields: [f('storageWarnPct', 'Warn when usage exceeds (%)', 'number')] },
];
