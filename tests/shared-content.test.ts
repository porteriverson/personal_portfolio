import { expect, test } from '@jest/globals';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { projectsData } from '@/content/projects';
import { mobileApps } from '@/content/mobileApps';
import { projects } from '@/lib/portfolio/catalog';
import { formatProjectTimeframe } from '@/lib/portfolio/projectDates';

test('project IDs are unique and local images exist', () => {
  expect(new Set(projectsData.map(project => project.id)).size).toBe(projectsData.length);
  for (const project of projectsData) {
    for (const image of project.images.filter(image => image.startsWith('/'))) {
      expect(existsSync(path.join(process.cwd(), 'public', image))).toBe(true);
    }
  }
});

test('every phone overview takes its project facts from the common catalog', () => {
  for (const app of mobileApps) {
    const project = projectsData.find(project => project.id === app.projectId)!;
    expect(app.name).toBe(project.title);
    expect(app.description).toBe(project.description);
    expect(app.source).toBe(project.demoLink || project.repoLink);
    expect(projects.some(item => item.id === String(project.id))).toBe(true);
  }
});

test('projects without documented dates render safely without inventing dates', () => {
  const counselor = projectsData.find(project => project.title === 'Third Counselor')!;
  expect(formatProjectTimeframe(counselor)).toBe('Dates not published');
  expect(projects.find(project => project.title === counselor.title)?.startDate).toBeNull();
});
