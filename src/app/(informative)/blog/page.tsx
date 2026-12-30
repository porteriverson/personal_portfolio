import type { Metadata } from 'next';
import { BlogIntro, BlogList } from '@/components/blog/BlogContent';
import { getPublishedPosts } from '@/lib/portfolio/blog';

export const metadata: Metadata = { title: 'Deliberately Human Thoughts · Porter Iverson', description: 'I typed all of these words, crazy, I know. Read why here → Human Thoughts.' };

export default function BlogPage() {
  return <main className="blog-classic"><div className="blog-shell"><BlogIntro /><BlogList posts={getPublishedPosts()} /></div></main>;
}
