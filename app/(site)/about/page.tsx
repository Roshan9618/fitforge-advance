import ContentPage, { pageMeta } from '@/components/ContentPage';
export async function generateMetadata() { return pageMeta('about', 'About us'); }
export default function Page() { return <ContentPage slug="about" />; }
