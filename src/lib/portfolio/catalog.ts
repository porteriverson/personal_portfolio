import { projectsData } from '@/content/projects';
import { experience, profile } from '@/content/profile';
import { getPublishedPosts } from './blog';

const publicLink = (value?: string) => value?.startsWith('https://') ? value : null;

// Explicitly select public fields. Adding fields to the website's project type
// must not silently publish those fields through MCP.
export const projects = projectsData.map((project) => ({
  id: String(project.id),
  title: project.title,
  description: project.description.trim(),
  technologies: project.technologies,
  type: project.type,
  statusAsPublished: project.status ?? null,
  startDate: project.startDate ?? null,
  endDateAsPublished: project.endDate ?? null,
  porterContributions: project.contributions?.trim() || null,
  links: {
    website: publicLink(project.demoLink),
    repository: publicLink(project.repoLink),
    appStore: publicLink(project.appStoreLink),
    video: publicLink(project.video),
  },
  sourceUrl: 'https://porteriverson.com/projects',
}));

const stopWords = new Set('a an and are as at be built by can did do does for from has have he his how i in is it me of on or porter projects show some tell that the their this to used was what which with work'.split(' '));

function normalize(text: string) {
  return text.toLowerCase().normalize('NFKC').replace(/[^\p{L}\p{N}+#.]+/gu, ' ').trim();
}

// Bounded lexical search over curated content; no model, external URL fetching,
// filesystem access, or execution of a visitor's input.
export function relevance(query: string, content: unknown) {
  const terms = [...new Set(normalize(query).split(/\s+/).filter((term) => term && !stopWords.has(term)))];
  const text = normalize(JSON.stringify(content));
  return terms.reduce((score, term) => score + (text.includes(term) ? 1 : 0), 0);
}

export function searchProjects({ query = '', technology, type, limit = 5 }: {
  query?: string; technology?: string; type?: 'Personal' | 'Group' | 'Professional'; limit?: number;
}) {
  return projects
    .filter((project) => !type || project.type === type)
    .filter((project) => !technology || project.technologies.some((tech) => normalize(tech).includes(normalize(technology))))
    .map((project) => ({ project, score: query.trim() ? relevance(query, project) : 1 }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ project }) => project);
}

export function searchPortfolio(query: string, limit = 5) {
  const entries = [
    { kind: 'profile', id: 'profile', title: profile.name, data: profile, sourceUrl: profile.sourceUrl },
    ...experience.map((item) => ({ kind: 'experience', id: item.id, title: item.title, data: item, sourceUrl: item.sourceUrl })),
    ...getPublishedPosts().map((item) => ({ kind: 'article', id: item.slug, title: item.title, data: item, sourceUrl: item.sourceUrl })),
    ...projects.map((item) => ({ kind: 'project', id: item.id, title: item.title, data: item, sourceUrl: item.sourceUrl })),
  ];
  return entries
    .map((entry) => ({ entry, score: relevance(query, entry.data) }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ entry }) => entry);
}
