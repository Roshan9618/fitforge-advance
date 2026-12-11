import { v2 as cloudinary } from 'cloudinary';
import { api, requireAdmin } from '@/lib/auth';

export const runtime = 'nodejs';
const ALLOWED = ['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'video/mp4', 'video/webm'];

export const POST = api(async (req: Request) => {
  await requireAdmin();
  const { CLOUDINARY_CLOUD_NAME: cloud_name, CLOUDINARY_API_KEY: api_key, CLOUDINARY_API_SECRET: api_secret } = process.env;
  if (!cloud_name || !api_key || !api_secret) return Response.json({ error: 'Cloudinary is not configured. Add CLOUDINARY_* env variables, or paste an image URL instead.' }, { status: 501 });
  cloudinary.config({ cloud_name, api_key, api_secret, secure: true });
  const file = (await req.formData()).get('file');
  if (!(file instanceof File)) return Response.json({ error: 'No file provided' }, { status: 400 });
  if (!ALLOWED.includes(file.type)) return Response.json({ error: 'Only JPG, PNG, WebP, AVIF, MP4 or WebM files are allowed' }, { status: 400 });
  if (file.size > 25 * 1024 * 1024) return Response.json({ error: 'File is larger than 25 MB' }, { status: 400 });
  const buf = Buffer.from(await file.arrayBuffer());
  const result: any = await new Promise((resolve, reject) =>
    cloudinary.uploader.upload_stream({ folder: 'fitforge', resource_type: 'auto' }, (e, r) => (e ? reject(e) : resolve(r))).end(buf)
  );
  return Response.json({ url: result.secure_url, bytes: result.bytes });
});
