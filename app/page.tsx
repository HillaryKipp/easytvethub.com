import type { Metadata } from 'next';
import { getDirectoryData } from '@/lib/data';
import { getPublishedArticles } from '@/lib/blog-data';
import { getEnvConfig } from '@/lib/supabase';
import { HomeView } from '@/components/HomeView';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const { siteUrl } = getEnvConfig();

  return {
    title: 'TVET Papers Kenya - CDACC & KNEC Past Papers, Assessor Guides & Candidate Tools | EasyTVET',
    description:
      'Download free Kenyan TVET past papers, CDACC assessor guides, candidate tools, cutting lists, and KNEC examination papers across Levels 3, 4, 5, and 6.',
    alternates: { canonical: `${siteUrl}/` },
    openGraph: {
      title: 'TVET Papers Kenya - CDACC & KNEC Past Papers, Assessor Guides & Candidate Tools | EasyTVET',
      description:
        'Download free Kenyan TVET past papers, CDACC assessor guides, candidate tools, cutting lists, and KNEC examination papers across Levels 3, 4, 5, and 6.',
      url: `${siteUrl}/`,
      images: [{ url: '/og-default.png', width: 1200, height: 630, alt: 'TVET Papers Kenya' }],
    },
    twitter: {
      card: 'summary_large_image',
      title: 'TVET Papers Kenya - CDACC & KNEC Past Papers, Assessor Guides & Candidate Tools | EasyTVET',
      description:
        'Download free Kenyan TVET past papers, CDACC assessor guides, candidate tools, cutting lists, and KNEC examination papers.',
      images: ['/og-default.png'],
    },
  };
}

export default async function HomePage() {
  const [data, articles] = await Promise.all([
    getDirectoryData(),
    getPublishedArticles(),
  ]);

  return <HomeView data={data} articles={articles.slice(0, 6)} />;
}
