import { notFound } from 'next/navigation';
import ResourceManager from '@/components/admin/ResourceManager';
import { resources } from '@/lib/resources';
export default function Page({ params }: { params: { resource: string } }) {
  if (!resources[params.resource]) notFound();
  return <ResourceManager key={params.resource} resource={params.resource} />;
}
