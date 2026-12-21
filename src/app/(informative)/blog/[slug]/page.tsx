import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { BlogArticle } from '@/components/blog/BlogContent';
import { getPublishedPosts } from '@/lib/portfolio/blog';

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return getPublishedPosts().map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = getPublishedPosts().find(post => post.slug === slug);
  if (!post) return {};
  return { title: `${post.title} · Porter Iverson`, description: post.description, alternates: { canonical: post.sourceUrl } };
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const post = getPublishedPosts().find(post => post.slug === slug);
  if (!post) notFound();
  return <main className="blog-classic"><div className="blog-shell"><Link className="blog-back" href="/blog">← All articles</Link><BlogArticle post={post} /></div></main>;
}
