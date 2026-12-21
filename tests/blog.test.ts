import { beforeEach, expect, test } from '@jest/globals';
import { parsePublishedPosts } from '@/lib/portfolio/blog';

let files: { file: string; source: string }[];
beforeEach(() => { files = []; });
const write = (name: string, metadata: string, body = 'A decision I made, and why.') => files.push({ file: `${name}.md`, source: `---\n${metadata}\n---\n${body}` });
const valid = 'title: "A technical decision"\ndescription: "A candid project story"\ndate: "2026-01-12"\nprojectIds: [7]\ntags: [design]\ndraft: false';

test('only explicit published articles leave the server, newest first', () => {
  write('earlier', valid);
  write('later', valid.replace('2026-01-12', '2026-02-03'));
  write('unfinished', 'draft: true', 'PRIVATE-DRAFT-TEXT');
  write('not-opted-in', 'title: Missing publication flag', 'PRIVATE-MISSING-FLAG');
  write('string-flag', 'draft: "false"', 'PRIVATE-STRING-FLAG');
  const posts = parsePublishedPosts(files);
  expect(posts.map(post => post.slug)).toEqual(['later', 'earlier']);
  expect(posts[0]).toMatchObject({ projectIds: [7], tags: ['design'], sourceUrl: 'https://porteriverson.com/blog/later' });
  expect(JSON.stringify(posts)).not.toContain('PRIVATE-');
});

test.each([
  ['invalid calendar date', valid.replace('2026-01-12', '2026-02-30'), 'body'],
  ['unknown project', valid.replace('[7]', '[999999]'), 'body'],
  ['missing title', valid.replace('title: "A technical decision"', ''), 'body'],
  ['empty body', valid, '  '],
])('rejects a published article with %s', (_label, metadata, body) => {
  write('broken', metadata, body);
  expect(() => parsePublishedPosts(files)).toThrow(/broken.md/);
});

test('requires a usable URL slug for published posts', () => {
  write('Bad File Name', valid);
  expect(() => parsePublishedPosts(files)).toThrow(/filename/);
});
