import Link from 'next/link';
import Markdown from 'react-markdown';
import { projectsData } from '@/content/projects';
import type { BlogPost } from '@/lib/portfolio/blogTypes';

export function BlogIntro() {
  return <><h1>Deliberately Human Thoughts</h1><p className="blog-intro">I typed all of these words, crazy, I know. Read why here → <Link href="/blog/human-thoughts">Human Thoughts</Link></p></>;
}

export function BlogList({ posts, onSelect }: { posts: BlogPost[]; onSelect?: (post: BlogPost) => void }) {
  if (!posts.length) return <div className="blog-empty"><h2>Articles are on the way.</h2><p>I’ll be sharing stories from my projects here.</p></div>;
  return <div className="blog-list">{posts.map(post => <article key={post.slug}>
    <time dateTime={post.date}>{formatBlogDate(post.date)}</time>
    <h2>{onSelect ? <button onClick={() => onSelect(post)}>{post.title}</button> : <Link href={`/blog/${post.slug}`}>{post.title}</Link>}</h2>
    <p>{post.description}</p><div className="blog-tags">{post.tags.map(tag => <span key={tag}>{tag}</span>)}</div>
  </article>)}</div>;
}

export function formatBlogDate(date: string) {
  return new Intl.DateTimeFormat('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${date}T00:00:00Z`));
}

export function BlogArticle({ post }: { post: BlogPost }) {
  const related = projectsData.filter(project => post.projectIds.includes(project.id));
  return <article>
    <header className="blog-article-header"><time dateTime={post.date}>{formatBlogDate(post.date)}</time><h1>{post.title}</h1><p className="blog-intro">{post.description}</p>
      <div className="blog-tags">{post.tags.map(tag => <span key={tag}>{tag}</span>)}</div>
    </header>
    <div className="blog-prose"><Markdown>{post.body}</Markdown></div>
    {related.length > 0 && <aside className="blog-related"><h2>Projects in this article</h2>{related.map(project => <Link key={project.id} href="/projects">{project.title}</Link>)}</aside>}
  </article>;
}
