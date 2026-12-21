// Server-only loader. Never import this module into a client component.
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import { z } from 'zod';
import { projectsData } from '@/content/projects';
import type { BlogPost } from './blogTypes';

const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine(value => {
  const parsed = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}, 'Use a real calendar date in YYYY-MM-DD format');
const metadata = z.object({
  title: z.string().trim().min(1),
  description: z.string().trim().min(1),
  date,
  tags: z.array(z.string().trim().min(1)).default([]),
  projectIds: z.array(z.number().int().refine(id => projectsData.some(project => project.id === id), 'Unknown project ID')).default([]),
});

export function getPublishedPosts(): BlogPost[] {
  const directory = path.join(process.cwd(), 'content/blog');
  return parsePublishedPosts(readdirSync(directory).filter(file => file.endsWith('.md')).map(file => ({
    file,
    source: readFileSync(path.join(directory, file), 'utf8'),
  })));
}

// Parsing is separate so publication rules can be tested without arbitrary file access.
export function parsePublishedPosts(files: { file: string; source: string }[]): BlogPost[] {
  return files.flatMap(({ file, source }) => {
    const slug = file.slice(0, -3);
    const { data, content } = matter(source);
    // Explicit opt-in. Missing draft, true, or "false" strings are not publication.
    if (data.draft !== false) return [];
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) throw new Error(`Invalid blog filename: ${file}`);
    const parsed = metadata.safeParse(data);
    if (!parsed.success) throw new Error(`Invalid metadata in ${file}: ${parsed.error.message}`);
    if (!content.trim()) throw new Error(`Published post ${file} has no body`);
    return [{ ...parsed.data, slug, body: content.trim(), sourceUrl: `https://porteriverson.com/blog/${slug}` }];
  }).sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug));
}
