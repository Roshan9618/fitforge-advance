import dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });
dotenv.config();
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import * as M from '../lib/models';

const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
const u = (id: string) => `https://images.unsplash.com/${id}`;
let seed = 42;
const rnd = () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const pick = <T,>(a: T[]) => a[Math.floor(rnd() * a.length)];
const weighted = <T,>(a: [T, number][]) => { let r = rnd() * a.reduce((s, x) => s + x[1], 0); for (const [v, w] of a) if ((r -= w) <= 0) return v; return a[0][0]; };
const daysAgo = (n: number) => new Date(Date.now() - n * 864e5);
const addMonths = (d: Date, m: number) => { const x = new Date(d); x.setMonth(x.getMonth() + m); return x; };

const IMG = { gym: u('photo-1534438327276-14e5300c3a48'), floor: u('photo-1571019613454-1cb2f99b2d8b'), lift: u('photo-1517836357463-d25dfeac3438'), db: u('photo-1571902943202-507ec2618e8f'), yoga: u('photo-1544367567-0f2fcb009e0b'), cls: u('photo-1518611012118-696072aa579a'), fit: u('photo-1540497077202-7c8a3999166f'), gym2: u('photo-1581009146145-b5ef050c2e1e') };

async function main() {
  if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI missing in .env.local');
  await mongoose.connect(process.env.MONGODB_URI);
  const reset = process.argv.includes('--reset');
  if (reset) { for (const m of Object.values(M.modelMap)) await m.deleteMany({}); await Promise.all([M.Setting.deleteMany({}), M.Member.deleteMany({}), M.AnalyticsEvent.deleteMany({})]); console.log('Existing data wiped'); }
  const empty = async (m: any) => (await m.countDocuments()) === 0;

  // Admin
  const { ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
  if (ADMIN_EMAIL && ADMIN_PASSWORD && ADMIN_PASSWORD.length >= 10) {
    await M.AdminUser.findOneAndUpdate({ email: ADMIN_EMAIL.toLowerCase() }, { email: ADMIN_EMAIL.toLowerCase(), name: 'Admin', passwordHash: await bcrypt.hash(ADMIN_PASSWORD, 12) }, { upsert: true });
    console.log('Admin ready:', ADMIN_EMAIL);
  } else console.warn('ADMIN_EMAIL / ADMIN_PASSWORD (10+ chars) not set: no admin user created');

  if (await empty(M.Setting)) await M.Setting.create({
    key: 'site', gymName: 'IronPulse Fitness Club', tagline: 'Strength, yoga and personal coaching under one roof in Noida.', phone: '+91 98765 43210', whatsapp: '919876543210', email: 'hello@ironpulse.example',
    address: 'Plot 14, Sector 62\nNoida, Uttar Pradesh 201309', city: 'Noida', mapLink: 'https://maps.google.com/?q=Sector+62+Noida', mapEmbedUrl: 'https://www.google.com/maps?q=Sector+62+Noida&output=embed',
    hours: ['Monday to Saturday: 5:30 AM – 10:30 PM', 'Sunday: 7:00 AM – 1:00 PM'], holidays: 'Closed on Holi, Diwali and Republic Day. Reduced hours on other public holidays; check our WhatsApp status.',
    social: { instagram: 'https://instagram.com/', facebook: 'https://facebook.com/', youtube: 'https://youtube.com/' },
    hero: { headline: 'Train hard. Recover well. Come back stronger.', subheadline: 'A coached gym floor, daily yoga and personal training with certified trainers. Try a session free.', image: IMG.gym },
    seo: { title: 'IronPulse Fitness Club, Noida | Gym, Yoga & Personal Training', description: 'Gym membership, yoga classes and personal training in Sector 62, Noida. Book a free trial today.', keywords: 'gym in noida, yoga classes, personal trainer, gym membership' },
    pixel: { enabled: false, pixelId: '' }, payment: { provider: '', enabled: false }, storageWarnPct: 80,
  });

  let plans: any[] = [];
  if (await empty(M.Plan)) plans = await M.Plan.insertMany([
    { name: 'Starter', durationKey: 'monthly', durationMonths: 1, price: 1800, originalPrice: 0, features: ['Full gym floor access', 'Group classes', 'Free fitness assessment'], order: 1 },
    { name: 'Committed', durationKey: 'quarterly', durationMonths: 3, price: 4800, originalPrice: 5400, features: ['Everything in Starter', 'One body composition scan', 'Locker included'], order: 2 },
    { name: 'Performer', durationKey: 'half-yearly', durationMonths: 6, price: 8400, originalPrice: 10800, features: ['Everything in Committed', '2 guest passes', 'Quarterly program review'], popular: true, order: 3 },
    { name: 'Lifer', durationKey: 'yearly', durationMonths: 12, price: 14400, originalPrice: 21600, features: ['Everything in Performer', '4 personal training sessions', 'Priority class booking'], order: 4 },
  ]); else plans = await M.Plan.find().lean();

  if (await empty(M.Program)) await M.Program.insertMany([
    ['Strength Foundations', 'Strength', 'Learn the big lifts with coached technique.', 'Squat, hinge, press and pull taught from scratch with progressive loading. Ideal if you are new to barbells or returning after a break.', IMG.lift, '60 min', 'Beginner'],
    ['Powerbuilding', 'Strength', 'Heavy compound lifts plus hypertrophy work.', 'Four-day split blending strength peaks with muscle-building accessories. Coached warm-ups and tracked progression.', IMG.db, '75 min', 'Intermediate'],
    ['Cardio Conditioning', 'Cardio', 'Build your engine on rowers, bikes and treadmills.', 'Zone-based cardio blocks that improve stamina without burning you out.', IMG.floor, '45 min', 'All levels'],
    ['HIIT 45', 'HIIT', 'Short, hard intervals. Big calorie burn.', 'Coach-led circuits with scaling options for every level. Heart-rate zones tracked on the board.', IMG.cls, '45 min', 'All levels'],
    ['Hatha Yoga', 'Yoga', 'Slow flow, deep stretch, steady breathing.', 'Foundational postures, alignment cues and breathwork. A gentle start for stiff bodies.', IMG.yoga, '60 min', 'Beginner'],
    ['Vinyasa Flow', 'Yoga', 'Move with the breath in continuous flow.', 'A dynamic sequence linking breath and movement to build heat, balance and strength.', IMG.yoga, '60 min', 'Intermediate'],
    ['Power Yoga', 'Yoga', 'Strength-focused yoga for athletes.', 'Longer holds, arm balances and core work for a stronger, more mobile body.', IMG.yoga, '60 min', 'Advanced'],
    ['1-to-1 Personal Training', 'Personal Training', 'Fully customised coaching.', 'A coach plans every session around your goal, schedule and injury history, with monthly progress reviews.', IMG.gym2, '60 min', 'All levels'],
    ['Weight Loss Coaching', 'Personal Training', 'Training plus habit coaching.', 'Structured training and weekly check-ins focused on sustainable fat loss, not crash diets.', IMG.fit, '60 min', 'All levels'],
    ['Mobility Lab', 'Mobility', 'Fix stiff hips, shoulders and backs.', 'Small-group mobility sessions to improve range of motion and reduce desk-job aches.', IMG.cls, '40 min', 'All levels'],
  ].map(([title, category, summary, description, image, duration, level], i) => ({ title, slug: slugify(title as string), category, summary, description, image, duration, level, order: i + 1 })));

  if (await empty(M.Trainer)) await M.Trainer.insertMany([
    { name: 'Rohit Malhotra', role: 'Head Strength Coach', specializations: ['Powerlifting', 'Hypertrophy', 'Injury return'], bio: 'Rohit has coached lifters from first-day beginners to state-level competitors. He builds programs around technique first, load second.', experienceYears: 11, certifications: ['ACE CPT', 'USAW Level 1'], image: u('photo-1583454110551-21f2fa2afe61') },
    { name: 'Ananya Sharma', role: 'Yoga Lead', specializations: ['Vinyasa', 'Hatha', 'Prenatal yoga'], bio: 'Ananya teaches yoga as a skill: breath, balance and patience. Her classes are known for clear cues and calm pacing.', experienceYears: 8, certifications: ['RYT-500', 'Prenatal Yoga Certified'], image: u('photo-1518310383802-640c2de311b2') },
    { name: 'Imran Khan', role: 'Conditioning & HIIT Coach', specializations: ['HIIT', 'Fat loss', 'Functional fitness'], bio: 'Imran runs the high-energy morning HIIT batches. He makes tough sessions scalable so everyone finishes strong.', experienceYears: 7, certifications: ['NASM CPT', 'Precision Nutrition L1'], image: u('photo-1567013127542-490d757e51fc') },
    { name: 'Neha Verma', role: 'Weight Loss & Habit Coach', specializations: ['Weight loss', 'Women’s strength', 'Nutrition basics'], bio: 'Neha pairs sensible training with habit coaching. Her clients focus on consistency over perfection.', experienceYears: 6, certifications: ['ACSM CPT', 'Nutrition Coach'], image: u('photo-1594381898411-846e7d193883') },
  ].map((t, i) => ({ ...t, slug: slugify(t.name), order: i + 1 })));

  if (await empty(M.Workout)) await M.Workout.insertMany([
    { title: 'Beginner Full Body', slug: 'beginner-full-body', level: 'Beginner', goal: 'General fitness', daysPerWeek: 3, durationWeeks: 8, summary: 'Three full-body sessions a week to build a base of strength and confidence.', schedule: 'Mon: Squat, push-up, row, plank\nWed: Deadlift, overhead press, lat pulldown, farmer carry\nFri: Lunge, bench press, cable row, core circuit', image: IMG.lift },
    { title: 'Fat Loss 12', slug: 'fat-loss-12', level: 'All levels', goal: 'Fat loss', daysPerWeek: 5, durationWeeks: 12, summary: 'Strength training, intervals and daily steps for steady fat loss.', schedule: 'Mon: Lower body strength\nTue: HIIT 30 + core\nWed: Upper body strength\nThu: Zone 2 cardio 40 min\nFri: Full body circuit\nSat: Optional yoga or walk', image: IMG.fit },
    { title: 'Upper / Lower Split', slug: 'upper-lower-split', level: 'Intermediate', goal: 'Muscle gain', daysPerWeek: 4, durationWeeks: 10, summary: 'Classic four-day split for steady muscle growth with progressive overload.', schedule: 'Mon: Upper (heavy)\nTue: Lower (heavy)\nThu: Upper (volume)\nFri: Lower (volume)', image: IMG.db },
  ]);

  if (await empty(M.ClassSession)) {
    const rows: any[] = [];
    const coaches = { Yoga: 'Ananya Sharma', HIIT: 'Imran Khan', Strength: 'Rohit Malhotra', Mobility: 'Neha Verma' };
    const add = (days: string[], title: string, type: keyof typeof coaches, s: string, e: string, cap: number) => days.forEach((day) => rows.push({ title, type, day, startTime: s, endTime: e, trainerName: coaches[type], capacity: cap }));
    add(['Monday', 'Wednesday', 'Friday'], 'Morning Hatha Yoga', 'Yoga', '06:30', '07:30', 20);
    add(['Tuesday', 'Thursday', 'Saturday'], 'Vinyasa Flow', 'Yoga', '07:00', '08:00', 20);
    add(['Monday', 'Wednesday', 'Friday'], 'HIIT 45', 'HIIT', '07:00', '07:45', 25);
    add(['Tuesday', 'Thursday'], 'Evening HIIT', 'HIIT', '18:30', '19:15', 25);
    add(['Monday', 'Thursday'], 'Strength Foundations', 'Strength', '19:00', '20:00', 12);
    add(['Tuesday', 'Friday'], 'Mobility Lab', 'Mobility', '20:00', '20:40', 15);
    add(['Saturday'], 'Power Yoga', 'Yoga', '09:00', '10:00', 18);
    add(['Sunday'], 'Sunday Restorative Yoga', 'Yoga', '08:00', '09:00', 20);
    await M.ClassSession.insertMany(rows);
  }

  if (await empty(M.Facility)) await M.Facility.insertMany([
    ['Strength floor', 'Facility', '4 power racks, 2 deadlift platforms and a full dumbbell range from 2 to 50 kg.', IMG.lift], ['Cardio zone', 'Facility', '12 treadmills, bikes, rowers and cross-trainers with TVs and AC.', IMG.floor], ['Yoga studio', 'Facility', 'Air-conditioned studio with wooden floor, props and natural light.', IMG.yoga], ['Functional area', 'Facility', 'Turf lane, sleds, battle ropes and plyo boxes for conditioning.', IMG.cls],
    ['Locker rooms and showers', 'Facility', 'Clean lockers, hot-water showers and separate changing areas.', IMG.gym2], ['Power racks', 'Equipment', 'Calibrated plates and bars with safety spotter arms.', IMG.lift], ['Dumbbells 2-50 kg', 'Equipment', 'Hex dumbbells with two full racks.', IMG.db], ['Rowing machines', 'Equipment', 'Air rowers with performance monitors.', IMG.floor],
  ].map(([name, category, description, image]) => ({ name, category, description, image })));

  if (await empty(M.Testimonial)) await M.Testimonial.insertMany([
    ['Aditi Rao', 'Member for 14 months', 5, 'I came in scared of the weights room. Rohit taught me to deadlift properly and I have not missed a week since.'],
    ['Karan Singh', 'Yearly member', 5, 'The morning HIIT batch is brutal in the best way. Lost 9 kg in four months without feeling starved.'],
    ['Pooja Mehta', 'Yoga member', 5, 'Ananya’s classes fixed my lower back pain. Small batches mean she actually corrects your posture.'],
    ['Vikram Chauhan', 'Quarterly member', 4, 'Clean gym, no crowd at 6 am and trainers who know your name. Parking can be tight in the evening.'],
    ['Sana Ahmed', 'Personal training client', 5, 'Neha built a plan around my shifts. The monthly reviews keep me honest.'],
    ['Deepak Joshi', 'Half-yearly member', 5, 'Equipment is well maintained and the staff genuinely help. Worth every rupee.'],
  ].map(([name, role, rating, text]) => ({ name, role, rating, text })));

  if (await empty(M.Gallery)) await M.Gallery.insertMany([
    { title: 'Karan: 9 kg down in 16 weeks', kind: 'transformation', image: IMG.fit, description: 'Four sessions a week, HIIT plus lifting, with a simple protein-first meal plan.', durationWeeks: 16 },
    { title: 'Aditi: first pull-up at 12 weeks', kind: 'transformation', image: IMG.lift, description: 'Went from assisted bands to a strict pull-up with a three-day strength plan.', durationWeeks: 12 },
    { title: 'Rahul: lean muscle gain', kind: 'transformation', image: IMG.db, description: 'Upper/lower split with progressive overload and enough sleep.', durationWeeks: 20 },
    { title: 'Sana: strength and posture', kind: 'before-after', beforeImage: IMG.gym2, afterImage: IMG.gym, description: 'Demo images. Replace with member-approved photos from the admin panel.', durationWeeks: 14 },
    { title: 'Vikram: fat loss', kind: 'before-after', beforeImage: IMG.floor, afterImage: IMG.cls, description: 'Demo images. Replace with member-approved photos from the admin panel.', durationWeeks: 18 },
  ]);

  if (await empty(M.Blog)) await M.Blog.insertMany([
    ['How often should you train each week?', 'Training', 'Three well-planned sessions beat six random ones. Here is how to choose a frequency that fits your life.', IMG.lift, 'Rohit Malhotra', ['training', 'beginners'], 'Most beginners get excellent results from three full-body sessions a week.\n\n## Start with what you can repeat\n\nThe best schedule is the one you can keep for six months. If you can only manage two days, train two days and make them count.\n\n## Add days when progress slows\n\nOnce your weights stop going up for several weeks, add a fourth session or split your workouts into upper and lower days.'],
    ['Yoga for desk workers: 5 poses for stiff hips', 'Yoga', 'Sitting all day tightens hips and shoulders. These five poses take ten minutes.', IMG.yoga, 'Ananya Sharma', ['yoga', 'mobility'], 'Hours at a desk shorten your hip flexors and round your shoulders.\n\n## The five poses\n\nLow lunge, pigeon, cat-cow, thread the needle and child’s pose. Hold each for 5 slow breaths per side.\n\n## How often\n\nTen minutes daily works better than one long session a week.'],
    ['Protein basics: how much do you need?', 'Nutrition', 'A simple, evidence-based way to set your daily protein target.', IMG.fit, 'Neha Verma', ['nutrition', 'protein'], 'Most active adults do well with roughly 1.4 to 2.0 grams of protein per kilogram of body weight.\n\n## Spread it out\n\nAim for three to four meals with a palm-sized serving of dal, paneer, eggs, chicken, fish or curd.\n\nIf you have kidney disease or a medical condition, check with your doctor first.'],
    ['HIIT: why shorter can be better', 'Cardio', 'Short intervals can improve fitness fast when programmed well.', IMG.cls, 'Imran Khan', ['hiit', 'fat loss'], 'High intensity interval training alternates hard efforts with rest.\n\n## Who it suits\n\nMost healthy adults can start with 20 to 30 minutes, twice a week.\n\n## Keep it safe\n\nWarm up well, scale the moves and stop if you feel unwell. If you have a heart condition, get medical clearance first.'],
  ].map(([title, category, excerpt, coverImage, author, tags, content], i) => ({ title, slug: slugify(title as string), category, excerpt, coverImage, author, tags, content, published: true, publishedAt: daysAgo(10 + i * 14) })));

  if (await empty(M.Faq)) await M.Faq.insertMany([
    ['Do you offer a free trial?', 'Yes. Book a free trial session online and a coach will walk you through the gym and a short workout.', 'Membership'], ['Is there a joining fee?', 'No. The price you see on the plans page is the price you pay.', 'Membership'],
    ['Can I freeze my membership?', 'Quarterly plans and above can be frozen for up to 15 days per year with prior notice, for example for travel or medical reasons.', 'Membership'], ['What are your opening hours?', 'Monday to Saturday 5:30 AM to 10:30 PM and Sunday 7 AM to 1 PM. Holiday timings are posted on the contact page.', 'General'],
    ['Do I need prior experience?', 'No. Our coaches adapt every program to your level and teach technique from day one.', 'Training'], ['Are group classes included?', 'Yes, all group classes including yoga and HIIT are included in every membership.', 'Classes'],
    ['Can beginners join yoga classes?', 'Absolutely. Hatha Yoga is designed for beginners and every teacher offers modifications.', 'Classes'], ['How do I pay?', 'Online payment is not enabled yet. After your registration is approved you can pay at the front desk by cash, UPI or card.', 'Payments'],
  ].map(([question, answer, category], i) => ({ question, answer, category, order: i + 1 })));

  if (await empty(M.PageDoc)) await M.PageDoc.insertMany([
    { slug: 'about', title: 'About IronPulse', seoDescription: 'Who we are and how we coach.', content: 'IronPulse Fitness Club opened in Sector 62, Noida with one idea: a gym where coaching is part of the membership, not an expensive extra.\n\n## What we believe\n\nGood training is simple, progressive and repeatable. We teach technique, track your numbers and adjust your plan as you improve.\n\n## Who we are\n\nOur team of certified strength, yoga and conditioning coaches is on the floor from opening to close. We keep batches small so nobody is a stranger.' },
    { slug: 'our-gym', title: 'Our gym', seoDescription: 'Facilities, equipment and opening hours.', content: 'Over 6,000 sq ft of air-conditioned training space, designed for strength, conditioning and recovery.\n\nThe floor is cleaned several times a day and equipment is serviced every month.' },
    { slug: 'privacy-policy', title: 'Privacy Policy', seoDescription: 'How we collect and use your information.', content: 'Last updated: please set this date when you publish. This is a starting template and should be reviewed by a qualified professional for your jurisdiction.\n\n## What we collect\n\nWhen you book a trial, send an enquiry or register, we store the details you enter (name, phone, email and, for registrations, optional fitness goals and health notes) so our team can contact you and manage your membership.\n\n## Health information\n\nHealth notes are visible only to our staff and are never shared with advertising or analytics providers.\n\n## Analytics and cookies\n\nWith your consent we store a random identifier in your browser to count visits. If Meta Pixel is enabled, it loads only after you accept cookies and receives only page views and generic events such as “Lead” or “Contact”. We never send names, phone numbers, emails or health details to Meta.\n\n## Your choices\n\nYou can decline cookies in the banner, ask us to delete or correct your data by contacting us, and withdraw consent at any time.' },
    { slug: 'terms', title: 'Terms and Conditions', seoDescription: 'Membership terms and gym rules.', content: 'These are starting-point terms and should be reviewed and adapted by a qualified professional before use.\n\n## Membership\n\nMemberships are personal and non-transferable. A membership becomes active once approved by our team and paid for.\n\n## Health and safety\n\nTraining involves physical risk. You confirm you are fit to exercise or have consulted a doctor. Follow trainer instructions and report any injury immediately.\n\n## Payments and refunds\n\nFees are payable in advance. Refunds and freezes are handled as stated on the plans page or at the front desk.\n\n## Conduct\n\nRespect other members, re-rack your weights and wipe down equipment after use.' },
  ]);
  if (await empty(M.Banner)) await M.Banner.create({ text: 'Free trial week: book your session online. Limited slots daily.', link: '/free-trial', active: true });

  // ---- Demo transactional + analytics data (flagged isDemo so admin can hide it) ----
  await Promise.all([M.Member.deleteMany({ isDemo: true }), M.Booking.deleteMany({ isDemo: true }), M.Enquiry.deleteMany({ isDemo: true }), M.AnalyticsEvent.deleteMany({ isDemo: true })]);
  const names = ['Aarav Gupta', 'Diya Kapoor', 'Rohan Nair', 'Isha Bansal', 'Kabir Saxena', 'Meera Iyer', 'Arjun Reddy', 'Tanvi Desai', 'Yash Agarwal', 'Simran Kaur', 'Nikhil Bhatt', 'Riya Chopra', 'Harsh Vardhan', 'Kavya Menon', 'Sahil Arora', 'Anjali Pandey', 'Mohit Tyagi', 'Priya Dubey'];
  const goals = ['Fat loss', 'Muscle gain', 'Flexibility', 'General fitness', 'Strength', 'Stress relief'];
  const members = names.map((name, i) => {
    const plan: any = pick(plans); const startAgo = Math.floor(rnd() * 330); const start = daysAgo(startAgo); const end = addMonths(start, plan.durationMonths);
    const r = rnd(); const pending = i < 3 || r < 0.1; const cancelled = !pending && r > 0.92;
    const status = pending ? 'Pending' : cancelled ? 'Cancelled' : end < new Date() ? 'Expired' : 'Active';
    const phone = '+91 9' + String(800000000 + Math.floor(rnd() * 99999999));
    return { name, email: slugify(name).replace('-', '.') + '@example.com', phone, gender: pick(['Female', 'Male']), goal: pick(goals), planId: String(plan._id), planName: plan.name, price: plan.price, status, startDate: pending ? undefined : start, endDate: pending ? undefined : end, paymentStatus: pending ? 'Unpaid' : 'Paid', isDemo: true, createdAt: pending ? daysAgo(Math.floor(rnd() * 6)) : daysAgo(startAgo + 1) };
  });
  await M.Member.insertMany(members);

  const programs = ['Strength Foundations', 'HIIT 45', 'Hatha Yoga', '1-to-1 Personal Training', 'Weight Loss Coaching'];
  await M.Booking.insertMany(Array.from({ length: 14 }, (_, i) => ({ kind: i % 4 === 3 ? 'gym-visit' : 'free-trial', name: pick(names), phone: '+91 9' + String(700000000 + Math.floor(rnd() * 99999999)), email: '', preferredDate: daysAgo(-Math.floor(rnd() * 7)).toISOString().slice(0, 10), preferredTime: pick(['Morning (8-12)', 'Evening (4-8 pm)', 'Early morning (5-8 am)']), program: pick(programs), status: i < 5 ? 'New' : pick(['Contacted', 'Confirmed', 'Completed', 'Cancelled']), isDemo: true, createdAt: daysAgo(Math.floor(rnd() * 60)) })));
  await M.Enquiry.insertMany([['Membership enquiry: Performer', 'membership-enquiry', 'Is there a student discount on the half-yearly plan?'], ['Timings', 'contact', 'Do you have a ladies-only batch in the morning?'], ['Membership enquiry: Lifer', 'membership-enquiry', 'Can I add a family member later?'], ['Personal training fees', 'contact', 'What do you charge for 12 PT sessions?'], ['Parking', 'contact', 'Is there parking for two-wheelers?']].map(([subject, source, message], i) => ({ name: pick(names), phone: '+91 9' + String(600000000 + Math.floor(rnd() * 99999999)), subject, source, message, status: i < 2 ? 'New' : 'Resolved', isDemo: true, createdAt: daysAgo(i * 5 + 1) })));

  const pages: [string, number][] = [['/', 40], ['/membership', 18], ['/programs', 10], ['/free-trial', 9], ['/trainers', 6], ['/yoga', 6], ['/contact', 5], ['/blog', 3], ['/transformations', 3]];
  const clicks: [string, number][] = [['header-free-trial', 20], ['hero-free-trial', 14], ['plan-join-half-yearly', 10], ['floating-whatsapp', 9], ['floating-call', 6], ['plan-join-yearly', 5], ['cta-join', 4]];
  const events: any[] = [];
  for (let d = 59; d >= 0; d--) {
    const date = daysAgo(d); const weekend = [0, 6].includes(date.getDay());
    const visitors = Math.round((weekend ? 18 : 28) + rnd() * 22 + (60 - d) * 0.15);
    for (let v = 0; v < visitors; v++) {
      const vid = `demo-${d}-${v}`; const device = weighted<string>([['Mobile', 68], ['Desktop', 26], ['Tablet', 6]]); const source = weighted<string>([['Direct', 30], ['Search', 34], ['Social', 28], ['whatsapp.com', 8]]);
      const n = 1 + Math.floor(rnd() * 3.5);
      for (let k = 0; k < n; k++) {
        const at = new Date(date.getFullYear(), date.getMonth(), date.getDate(), 6 + Math.floor(rnd() * 16), Math.floor(rnd() * 60));
        events.push({ type: 'pageview', path: weighted(pages), visitorId: vid, device, source: k === 0 ? source : undefined, isDemo: true, createdAt: at });
        if (rnd() < 0.22) events.push({ type: 'click', path: '/', label: weighted(clicks), visitorId: vid, device, isDemo: true, createdAt: at });
      }
    }
  }
  await M.AnalyticsEvent.insertMany(events, { ordered: false });
  console.log(`Seeded: ${members.length} demo members, 14 demo bookings, 5 demo enquiries, ${events.length} demo analytics events`);
  console.log('Demo analytics/members are flagged isDemo=true. Untick "Include demo data" on the admin dashboard to see real data only.');
  await mongoose.disconnect();
}
main().catch((e) => { console.error(e.message || e); process.exit(1); });
