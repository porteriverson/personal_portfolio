'use client';
import { useRef, useState } from 'react';
import { ArrowLeft, ExternalLink } from 'lucide-react';
import type { BlogPost } from '@/lib/portfolio/blogTypes';
import { BlogArticle, BlogIntro, BlogList } from '@/components/blog/BlogContent';

export default function BlogWindow({ posts }: { posts: BlogPost[] }) {
  const [selected, setSelected] = useState<BlogPost | null>(null);
  const heading = useRef<HTMLDivElement>(null);
  const navigate = (post: BlogPost | null) => {
    setSelected(post);
    requestAnimationFrame(() => heading.current?.focus());
  };
  return <div className="content-page blog-shell blog-desktop" ref={heading} tabIndex={-1}>
    {selected ? <><div className="blog-navigation"><button className="text-button" onClick={() => navigate(null)}><ArrowLeft size={15} /> All articles</button><a href={`/blog/${selected.slug}`} target="_blank" rel="noopener noreferrer">Open article <ExternalLink size={14} /></a></div><BlogArticle post={selected} /></> : <><BlogIntro /><BlogList posts={posts} onSelect={navigate} /></>}
  </div>;
}
