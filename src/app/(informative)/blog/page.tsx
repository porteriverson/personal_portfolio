import type { Metadata } from 'next';
import { BlogIntro, BlogList } from '@/components/blog/BlogContent';
import { getPublishedPosts } from '@/lib/portfolio/blog';

export const metadata: Metadata = { title: 'Project notes · Porter Iverson', description: 'What I’m building, the decisions behind it, and what I’m learning along the way.' };

export default function BlogPage() {
  return <main className="blog-classic"><div className="blog-shell"><BlogIntro /><BlogList posts={getPublishedPosts()} /></div></main>;
}
