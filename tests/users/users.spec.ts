import { request as playwrightRequest } from '@playwright/test';
import { test, expect } from '../../src/fixtures/github.fixtures';
import { UserSchema } from '../../src/schemas/user.schema';

const GITHUB_HEADERS = {
  Accept: 'application/vnd.github+json',
  'X-GitHub-Api-Version': '2022-11-28',
};

test.describe('Users API', () => {
  test('GET /user returns 200 and valid schema when authenticated', async ({ client }) => {
    const response = await client.getAuthenticatedUser();

    expect(response.status()).toBe(200);
    UserSchema.parse(await response.json());
  });

  test('GET /user returns 401 with an invalid token', async () => {
    const ctx = await playwrightRequest.newContext({
      extraHTTPHeaders: {
        Authorization: 'Bearer this-is-not-a-valid-token',
        ...GITHUB_HEADERS,
      },
    });

    try {
      const response = await ctx.get('https://api.github.com/user');
      expect(response.status()).toBe(401);
    } finally {
      await ctx.dispose();
    }
  });

  test('GET /users/:username returns 200 and valid public user schema', async ({ client }) => {
    const response = await client.getUser('octocat');

    expect(response.status()).toBe(200);
    const body = await response.json();
    UserSchema.parse(body);
    expect(body.login).toBe('octocat');
  });

  test('GET /users/:username returns 404 for a nonexistent user', async ({ client }) => {
    const response = await client.getUser('this-user-xyz-does-not-exist-playwright-12345');

    expect(response.status()).toBe(404);
  });
});
