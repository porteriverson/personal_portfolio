import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { projects, relevance, searchPortfolio, searchProjects } from '@/lib/portfolio/catalog';
import { experience, profile } from '@/content/profile';
import { getPublishedPosts } from '@/lib/portfolio/blog';

const annotations = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false };
const query = z.string().trim().min(1).max(300);
const limit = z.number().int().min(1).max(10).default(5);

function result(data: Record<string, unknown>) {
  return { content: [{ type: 'text' as const, text: JSON.stringify(data) }], structuredContent: data };
}

export function createPortfolioServer() {
  const server = new McpServer({ name: 'porter-iverson-portfolio', version: '1.0.0' }, {
    instructions: 'Retrieve public, self-reported information about Porter Iverson for recruiters and technical peers. Cite sourceUrl links. Distinguish team achievements from porterContributions. Present dates and statuses as published, not verified live facts. Missing information is unknown: never infer job availability, work authorization, compensation, seniority, or personal attributes. Use published blog articles for documented decisions, challenges, and lessons; never invent missing stories. Search is lexical; an empty result is not proof of no experience. This server cannot send messages or access private accounts.',
  });

  server.registerTool('get_profile', {
    description: 'Get Porter Iverson’s public professional overview, education, and self-reported skills. Start here for recruiter introductions; use project tools for evidence of applied skills.',
    inputSchema: {}, annotations,
  }, async () => result({ profile }));

  server.registerTool('search_projects', {
    description: 'Find public projects by keywords, technology, or Personal/Group/Professional type. Returns stated contributions, stack, status, and source links. Omit filters to browse recent projects. Keyword search is lexical, not a skills assessment.',
    inputSchema: { query: query.optional(), technology: query.optional(), type: z.enum(['Personal', 'Group', 'Professional']).optional(), limit }, annotations,
  }, async (input) => result({ projects: searchProjects(input), searchMethod: 'lexical', noMatchMeaning: 'No matching published content; this does not establish a lack of experience.' }));

  server.registerTool('get_project', {
    description: 'Get a project by its ID from search_projects or its exact title (case insensitive). Includes Porter’s documented contribution and public technical details; does not fetch repository code or invent design rationale.',
    inputSchema: { id: query.describe('Project ID or exact project title.') }, annotations,
  }, async ({ id }) => {
    const project = projects.find((item) => item.id === id || item.title.toLowerCase() === id.toLowerCase());
    return project ? result({ project, articles: getPublishedPosts().filter(post => post.projectIds.includes(Number(project.id))).map(({ slug, title, sourceUrl }) => ({ slug, title, sourceUrl })), limitations: 'Use linked published articles for further context. Undocumented rationale, lessons, and metrics remain unknown.' })
      : { ...result({ error: 'Project not found. Use search_projects to discover valid IDs.' }), isError: true };
  });

  server.registerTool('get_experience', {
    description: 'Retrieve public work history and accomplishments from Porter’s published résumé. Optional keyword query filters roles. Present reflects the résumé wording and has not been independently reverified.',
    inputSchema: { query: query.optional() }, annotations,
  }, async ({ query }) => result({ experience: query ? experience.filter((item) => relevance(query, item) > 0) : experience, limitations: profile.limitations }));

  server.registerTool('search_portfolio', {
    description: 'Keyword search across Porter’s professional profile, education, work experience, projects, and published articles. Use for questions spanning multiple sources. Returns matching source records, not an AI-generated answer or candidate score.',
    inputSchema: { query, limit }, annotations,
  }, async ({ query, limit }) => result({ results: searchPortfolio(query, limit), searchMethod: 'lexical', noMatchMeaning: 'No matching published content; ask Porter for information that is not documented.' }));

  server.registerTool('search_posts', {
    description: 'Find published project articles containing design decisions, challenges, outcomes, and lessons in Porter’s own words. Omit query to browse. Drafts are never included.',
    inputSchema: { query: query.optional(), limit }, annotations,
  }, async ({ query, limit }) => result({ posts: getPublishedPosts()
    .map(post => ({ post, score: query ? relevance(query, post) : 1 }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ post }) => ({ slug: post.slug, title: post.title, description: post.description, date: post.date, tags: post.tags, projectIds: post.projectIds, sourceUrl: post.sourceUrl })), searchMethod: 'lexical' }));

  server.registerTool('get_post', {
    description: 'Read one published article by its exact slug from search_posts, including its Markdown body and source URL. Missing or draft posts are unavailable.',
    inputSchema: { slug: query }, annotations,
  }, async ({ slug }) => {
    const post = getPublishedPosts().find(post => post.slug === slug);
    return post ? result({ post }) : { ...result({ error: 'Published article not found.' }), isError: true };
  });

  return server;
}
