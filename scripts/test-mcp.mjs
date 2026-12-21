import assert from 'node:assert/strict';
import { request as httpRequest } from 'node:http';
import { request as httpsRequest } from 'node:https';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';

const url = new URL(process.env.MCP_TEST_URL ?? 'http://localhost:3000/api/mcp');
const client = new Client({ name: 'portfolio-integration-test', version: '1.0.0' });
const transport = new StreamableHTTPClientTransport(url);
const rpcHeaders = { 'Content-Type': 'application/json', Accept: 'application/json, text/event-stream' };
const rpc = (method, params = {}, id = 1) => JSON.stringify({ jsonrpc: '2.0', id, method, params });

try {
  await client.connect(transport);
  const { tools } = await client.listTools();
  assert.deepEqual(tools.map((tool) => tool.name).sort(), ['get_experience', 'get_post', 'get_profile', 'get_project', 'search_portfolio', 'search_posts', 'search_projects']);
  assert.ok(tools.every((tool) => tool.annotations.readOnlyHint));

  const call = async (name, args = {}) => {
    const response = await client.callTool({ name, arguments: args });
    assert.ok(!response.isError, JSON.stringify(response));
    return response.structuredContent;
  };
  const profile = await call('get_profile');
  assert.equal(profile.profile.name, 'Porter Iverson');
  assert.ok(profile.profile.limitations.includes('not provided'));
  assert.ok(!JSON.stringify(profile).includes('@gmail'));
  const mobile = await call('search_projects', { technology: 'React Native' });
  assert.ok(mobile.projects.some((project) => project.title === 'Elephrend'));
  assert.ok(mobile.projects.every((project) => project.technologies.includes('React Native')));
  const counselor = await call('get_project', { id: 'Third Counselor' });
  assert.equal(counselor.project.startDate, null);
  const posts = await call('search_posts');
  assert.ok(posts.posts.every(post => !('body' in post)));
  assert.ok((await client.callTool({ name: 'get_post', arguments: { slug: '_template' } })).isError);
  const groups = await call('search_projects', { type: 'Group', limit: 10 });
  assert.ok(groups.projects.length > 0);
  assert.ok(groups.projects.every((project) => project.type === 'Group'));
  const detail = await call('get_project', { id: 'Elephrend' });
  assert.ok(detail.project.porterContributions.includes('iOS app'));
  assert.equal(detail.project.sourceUrl, 'https://porteriverson.com/projects');
  const groupDetail = await call('get_project', { id: 'CineNiche' });
  assert.equal(groupDetail.project.type, 'Group');
  assert.ok(groupDetail.project.porterContributions.includes('.NET'));
  const work = await call('get_experience', { query: 'insurance' });
  assert.equal(work.experience.length, 1);
  assert.equal(work.experience[0].organization, 'The Insurance Center');
  const search = await call('search_portfolio', { query: 'Python', limit: 2 });
  assert.equal(search.results.length, 2);
  assert.ok(search.results.every((item) => item.sourceUrl.startsWith('https://porteriverson.com/')));
  const empty = await call('search_portfolio', { query: 'xyzzyundocumentedskill8675309' });
  assert.deepEqual(empty.results, []);
  assert.ok((await client.callTool({ name: 'get_project', arguments: { id: '../../.env' } })).isError);
  assert.ok((await client.callTool({ name: 'search_projects', arguments: { limit: 1000 } })).isError);
  assert.ok((await client.callTool({ name: 'search_portfolio', arguments: { query: 'x'.repeat(301) } })).isError);

  const foreign = await fetch(url, { method: 'POST', headers: { ...rpcHeaders, Origin: 'https://untrusted.example' }, body: rpc('tools/list') });
  assert.equal(foreign.status, 403);
  assert.equal(foreign.headers.get('access-control-allow-origin'), null);
  // Use the lower-level API: fetch may replace an explicit Host header.
  const badHostStatus = await new Promise((resolve, reject) => {
    const request = (url.protocol === 'https:' ? httpsRequest : httpRequest)(url, {
      method: 'POST', headers: { ...rpcHeaders, Host: 'untrusted.example' },
    }, (response) => { response.resume(); resolve(response.statusCode); });
    request.on('error', reject);
    request.end(rpc('tools/list'));
  });
  assert.equal(badHostStatus, 403);
  const preflight = await fetch(url, { method: 'OPTIONS', headers: { Origin: url.origin } });
  assert.equal(preflight.status, 204);
  assert.equal(preflight.headers.get('access-control-allow-origin'), url.origin);
  assert.equal((await fetch(url)).status, 405);
  assert.equal((await fetch(url, { method: 'DELETE' })).status, 405);
  const malformed = await fetch(url, { method: 'POST', headers: rpcHeaders, body: '{invalid' });
  assert.equal(malformed.status, 400);
  const oversized = await fetch(url, { method: 'POST', headers: rpcHeaders, body: rpc('tools/list', { padding: 'x'.repeat(17 * 1024) }) });
  assert.equal(oversized.status, 413);
  const chunked = await fetch(url, {
    method: 'POST', headers: rpcHeaders, duplex: 'half',
    body: new ReadableStream({ start(controller) { controller.enqueue(new TextEncoder().encode('x'.repeat(17 * 1024))); controller.close(); } }),
  });
  assert.equal(chunked.status, 413);
  console.log('MCP SDK connection, seven tools, evidence, validation, origin/host checks, and body limits passed.');
} finally {
  await client.close();
}

// Run last because the ceiling deliberately affects subsequent requests.
let limited = false;
for (let index = 0; index < 121; index++) {
  const response = await fetch(url, { method: 'POST', headers: rpcHeaders, body: rpc('ping') });
  await response.arrayBuffer();
  if (response.status === 429) {
    assert.ok(Number(response.headers.get('retry-after')) >= 1);
    limited = true;
    break;
  }
  assert.equal(response.status, 200);
}
assert.ok(limited, 'Expected the per-instance burst ceiling to return 429.');
console.log('MCP burst ceiling passed.');
