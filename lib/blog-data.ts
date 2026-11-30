import { getSupabaseClient } from './supabase';
import { Article, Author, EnrichedArticle } from './types';
import { ARTICLES_PART_1 } from './articles-part1';
import { ARTICLES_PART_2 } from './articles-part2';
import { ARTICLES_PART_3 } from './articles-part3';

export const DEFAULT_AUTHORS: Author[] = [
  {
    id: 'author-hillary-kipkorir-001',
    name: 'Hillary Kipkorir',
    slug: 'hillary-kipkorir',
    role_title: 'TVET Curriculum Specialist & Technical Assessor',
    bio: 'Experienced educator and curriculum specialist with a decade of expertise in Kenyan technical vocational training, TVET CDACC Competency-Based Education and Training (CBET) standards, and national technical assessment methodologies.',
    avatar_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80',
    social_links: {
      linkedin: 'https://www.linkedin.com/in/hillary-kipkorir',
      twitter: 'https://twitter.com/easytvethub',
    },
    is_verified: true,
    created_at: '2026-01-15T08:00:00Z',
    updated_at: '2026-11-15T10:00:00Z',
  },
  {
    id: 'author-editorial-team-002',
    name: 'EasyTVET Editorial Board',
    slug: 'editorial-board',
    role_title: 'TVET Quality Assurance & Verification Desk',
    bio: 'The independent verification team at EasyTVET Hub Kenya, dedicated to screening official KNEC and TVET-CDACC assessment circulars, cross-referencing national qualification frameworks, and maintaining past paper accuracy.',
    avatar_url: 'https://images.unsplash.com/photo-1557804506-669a67965ba0?auto=format&fit=crop&w=300&q=80',
    social_links: {
      website: 'https://easytvethub.com/about/',
    },
    is_verified: true,
    created_at: '2026-01-15T08:00:00Z',
    updated_at: '2026-11-15T10:00:00Z',
  },
];

export const DEFAULT_ARTICLES: Article[] = [
  ...ARTICLES_PART_1,
  ...ARTICLES_PART_2,
  ...ARTICLES_PART_3,
];

function calculateReadingTime(text: string): number {
  const wordsPerMinute = 200;
  const wordCount = text.trim().split(/\s+/).length;
  return Math.max(1, Math.ceil(wordCount / wordsPerMinute));
}

export async function getAuthors(): Promise<Author[]> {
  const supabase = getSupabaseClient();
  try {
    const { data, error } = await supabase
      .from('authors')
      .select('*')
      .order('created_at', { ascending: true });

    if (!error && data && data.length > 0) {
      return data as Author[];
    }
  } catch {
    // Fall back to default authors only if Supabase table doesn't exist or is unreachable
  }
  return DEFAULT_AUTHORS;
}

export async function getAuthorBySlug(slug: string): Promise<Author | null> {
  const authors = await getAuthors();
  return authors.find((a) => a.slug === slug) || null;
}

export async function getAuthorById(id: string): Promise<Author | null> {
  const authors = await getAuthors();
  return authors.find((a) => a.id === id) || null;
}

export async function getAllArticles(): Promise<Article[]> {
  const supabase = getSupabaseClient();
  try {
    const { data, error } = await supabase
      .from('articles')
      .select('*')
      .order('published_at', { ascending: false });

    if (!error && data && data.length > 0) {
      return (data as Article[]).sort(
        (a, b) =>
          new Date(b.published_at || b.updated_at).getTime() -
          new Date(a.published_at || a.updated_at).getTime()
      );
    }
  } catch {
    // Fall back to default articles only if Supabase table doesn't exist or is unreachable
  }
  return [...DEFAULT_ARTICLES].sort(
    (a, b) =>
      new Date(b.published_at || b.updated_at).getTime() -
      new Date(a.published_at || a.updated_at).getTime()
  );
}

const ARTICLE_SUMMARY_COLUMNS =
  'id, author_id, title, slug, excerpt, category, source_name, source_url, is_official_source, featured_image_url, featured_image_alt, is_cover_mockup, published, noindex, published_at, created_at, updated_at';

function enrichArticle(
  article: Article,
  authorMap: Map<string, Author>,
  authorBySlug: Map<string, Author>
): EnrichedArticle {
  const fallbackAuthor = DEFAULT_AUTHORS[0];
  const author =
    authorMap.get(article.author_id) ||
    (article.author_id.includes('editorial')
      ? authorBySlug.get('editorial-board')
      : authorBySlug.get('hillary-kipkorir')) ||
    fallbackAuthor;
  return {
    ...article,
    author,
    path: `/blog/${article.slug}/`,
    reading_time_minutes: article.content ? calculateReadingTime(article.content) : 5,
  };
}

export async function getPublishedArticles(): Promise<EnrichedArticle[]> {
  const [allArticles, authors] = await Promise.all([getAllArticles(), getAuthors()]);
  const authorMap = new Map(authors.map((a) => [a.id, a]));
  const authorBySlug = new Map(authors.map((a) => [a.slug, a]));

  return allArticles
    .filter((a) => a.published)
    .map((article) => enrichArticle(article, authorMap, authorBySlug));
}

export async function getPublishedArticleSummaries(limit?: number): Promise<EnrichedArticle[]> {
  const supabase = getSupabaseClient();
  const authors = await getAuthors();
  const authorMap = new Map(authors.map((a) => [a.id, a]));
  const authorBySlug = new Map(authors.map((a) => [a.slug, a]));

  try {
    let query = supabase
      .from('articles')
      .select(ARTICLE_SUMMARY_COLUMNS)
      .eq('published', true)
      .order('published_at', { ascending: false });

    if (limit) {
      query = query.limit(limit);
    }

    const { data, error } = await query;

    if (!error && data && data.length > 0) {
      return (data as unknown as Article[]).map((row) =>
        enrichArticle({ ...row, content: '' }, authorMap, authorBySlug)
      );
    }
  } catch {
    // Fall back to default articles only if Supabase table doesn't exist or is unreachable
  }

  const fallback = [...DEFAULT_ARTICLES]
    .filter((a) => a.published)
    .sort(
      (a, b) =>
        new Date(b.published_at || b.updated_at).getTime() -
        new Date(a.published_at || a.updated_at).getTime()
    );
  const sliced = limit ? fallback.slice(0, limit) : fallback;
  return sliced.map((article) => enrichArticle(article, authorMap, authorBySlug));
}

export async function getArticleBySlug(slug: string): Promise<EnrichedArticle | null> {
  const supabase = getSupabaseClient();
  const authors = await getAuthors();
  const authorMap = new Map(authors.map((a) => [a.id, a]));
  const authorBySlug = new Map(authors.map((a) => [a.slug, a]));

  try {
    const { data, error } = await supabase
      .from('articles')
      .select('*')
      .eq('slug', slug)
      .eq('published', true)
      .maybeSingle();

    if (!error && data) {
      return enrichArticle(data as Article, authorMap, authorBySlug);
    }
    // If Supabase succeeded and returned null, check whether the table has any rows at all
    if (!error && !data) {
      const { count } = await supabase
        .from('articles')
        .select('id', { count: 'exact', head: true });
      if (count && count > 0) {
        return null;
      }
    }
  } catch {
    // Fall back to default articles if Supabase is unreachable
  }

  const fallback = DEFAULT_ARTICLES.find((a) => a.slug === slug && a.published);
  return fallback ? enrichArticle(fallback, authorMap, authorBySlug) : null;
}

export async function getArticlesByAuthorId(authorId: string): Promise<EnrichedArticle[]> {
  const articles = await getPublishedArticleSummaries();
  return articles.filter((a) => a.author_id === authorId || a.author.id === authorId);
}
