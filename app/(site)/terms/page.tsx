import ContentPage, { pageMeta } from '@/components/ContentPage';
export async function generateMetadata() { return pageMeta('terms', 'Terms and Conditions'); }
export default function Page() { return <ContentPage slug="terms" />; }
