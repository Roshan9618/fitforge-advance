import ContentPage, { pageMeta } from '@/components/ContentPage';
export async function generateMetadata() { return pageMeta('privacy-policy', 'Privacy Policy'); }
export default function Page() { return <ContentPage slug="privacy-policy" />; }
