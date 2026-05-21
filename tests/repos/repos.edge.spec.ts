import { test, expect } from '../../src/fixtures/github.fixtures';

test.describe('Repositories edge cases', () => {
  test('POST /user/repos returns 422 when name is empty', async ({ client }) => {
    const response = await client.createRepo({ name: '' });

    expect(response.status()).toBe(422);
  });

  test('POST /user/repos returns 422 when repo name already exists', async ({
    client,
    testRepo,
  }) => {
    const { repo: existingName } = testRepo;

    const response = await client.createRepo({ name: existingName, private: true });

    expect(response.status()).toBe(422);
    const body = await response.json();
    expect(body.errors).toBeDefined();
  });

  test('GET /repos/:owner/:repo returns 404 for a nonexistent repo', async ({ client }) => {
    const response = await client.getRepo('octocat', 'this-repo-does-not-exist-pw-12345');

    expect(response.status()).toBe(404);
  });
});
