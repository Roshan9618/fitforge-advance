import mongoose from 'mongoose';
import { v2 as cloudinary } from 'cloudinary';
import { connectDB } from '@/lib/db';
import { api, requireAdmin } from '@/lib/auth';

export const runtime = 'nodejs';

export const GET = api(async () => {
  await requireAdmin();
  const out: any = { mongo: { status: 'disconnected' }, cloudinary: { status: 'not_configured' } };

  try {
    await connectDB();
    const db = mongoose.connection.db!;
    await db.admin().ping();
    const stats: any = await db.command({ dbStats: 1, scale: 1 });
    const cols = await db.listCollections().toArray();
    const collections = await Promise.all(cols.map(async (c) => {
      let size: number | null = null, storageSize: number | null = null;
      try { const s: any = await db.command({ collStats: c.name }); size = s.size; storageSize = s.storageSize; } catch {}
      return { name: c.name, count: await db.collection(c.name).estimatedDocumentCount(), size, storageSize };
    }));
    const limitMb = Number(process.env.MONGODB_STORAGE_LIMIT_MB) || null;
    out.mongo = {
      status: 'connected', db: db.databaseName, dataSize: stats.dataSize, storageSize: stats.storageSize, indexSize: stats.indexSize, objects: stats.objects,
      limitBytes: limitMb ? limitMb * 1024 * 1024 : null, limitNote: limitMb ? 'Limit comes from MONGODB_STORAGE_LIMIT_MB (set by you, not read from Atlas).' : null,
      collections: collections.sort((a, b) => (b.storageSize || 0) - (a.storageSize || 0)),
    };
  } catch (e: any) { out.mongo = { status: 'error', message: e?.message?.slice(0, 160) || 'Connection failed' }; }

  const { CLOUDINARY_CLOUD_NAME: cloud_name, CLOUDINARY_API_KEY: api_key, CLOUDINARY_API_SECRET: api_secret } = process.env;
  if (cloud_name && api_key && api_secret) {
    try {
      cloudinary.config({ cloud_name, api_key, api_secret, secure: true });
      const u: any = await cloudinary.api.usage();
      out.cloudinary = { status: 'connected', plan: u.plan, storage: u.storage, bandwidth: u.bandwidth, resources: u.resources, derivedResources: u.derived_resources, transformations: u.transformations, credits: u.credits, mediaLimits: u.media_limits, lastUpdated: u.last_updated };
    } catch (e: any) { out.cloudinary = { status: 'error', message: e?.message?.slice(0, 160) || 'Cloudinary request failed' }; }
  }
  return Response.json(out);
});
