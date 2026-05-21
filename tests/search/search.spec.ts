import { test, expect } from '../../src/fixtures/github.fixtures';
import { SearchReposResultSchema, SearchIssuesResultSchema } from '../../src/schemas/search.schema';

test.describe('Search API', () => {
  test('GET /search/repositories returns valid schema and results', async ({ client }) => {
    const response = await client.searchRepos('playwright testing', { per_page: 5 });

    expect(response.status()).toBe(200);
    const body = await response.json();
    SearchReposResultSchema.parse(body);
    expect(body.total_count).toBeGreaterThan(0);
    expect(body.items.length).toBeGreaterThan(0);
  });

  test('GET /search/issues returns valid schema and results', async ({ client }) => {
    const response = await client.searchIssues('type:pr state:open label:bug', { per_page: 5 });

    expect(response.status()).toBe(200);
    const body = await response.json();
    SearchIssuesResultSchema.parse(body);
    expect(body.total_count).toBeGreaterThan(0);
  });

  test('GET /search/repositories returns 422 when q param is empty', async ({ client }) => {
    const response = await client.searchRepos('');

    expect(response.status()).toBe(422);
  });

  test('search responses include X-RateLimit headers', async ({ client }) => {
    const response = await client.searchRepos('octocat', { per_page: 1 });

    expect(response.status()).toBe(200);
    const headers = response.headers();
    expect(headers['x-ratelimit-limit']).toBeDefined();
    expect(headers['x-ratelimit-remaining']).toBeDefined();
    expect(headers['x-ratelimit-reset']).toBeDefined();
  });
});
