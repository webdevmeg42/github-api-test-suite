import { test, expect } from '../../src/fixtures/github.fixtures';

test.describe('Issues edge cases', () => {
  test('POST /issues returns 422 when title is empty', async ({ client, testRepo }) => {
    const { owner, repo } = testRepo;

    const response = await client.createIssue(owner, repo, { title: '' });

    expect(response.status()).toBe(422);
  });

  test('GET /issues/:number returns 404 for a nonexistent issue number', async ({
    client,
    testRepo,
  }) => {
    const { owner, repo } = testRepo;

    const response = await client.getIssue(owner, repo, 999999);

    expect(response.status()).toBe(404);
  });
});
