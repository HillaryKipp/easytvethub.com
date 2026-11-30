import type { Metadata } from 'next';
import { getDirectoryData } from '@/lib/data';
import { getPublishedArticleSummaries } from '@/lib/blog-data';
import { getEnvConfig } from '@/lib/supabase';
import { HomeView } from '@/components/HomeView';
import type { DirectoryData } from '@/lib/types';

export const dynamic = 'force-static';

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
    getPublishedArticleSummaries(6),
  ]);

  // HomeView is a client component, so everything passed in is serialized into the page payload.
  // It only needs programmes, departments, a light course list and levels - NOT units/resources.
  const slimData: DirectoryData = {
    programmes: data.programmes.map((p) => ({ ...p, intro: null, description: null, faq: [] })),
    departments: data.departments.map((d) => ({ ...d, intro: null, description: null, faq: [] })),
    courses: data.courses.map((c) => ({
      ...c,
      intro: null,
      description: null,
      faq: [],
      units: [],
      programme: { ...c.programme, intro: null, description: null, faq: [] },
      department: { ...c.department, intro: null, description: null, faq: [] },
    })) as DirectoryData['courses'],
    modules: [],
    units: [],
    resources: [],
    levels: data.levels,
  };

  return <HomeView data={slimData} articles={articles} />;
}
