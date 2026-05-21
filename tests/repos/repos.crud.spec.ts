import { test, expect } from '../../src/fixtures/github.fixtures';
import { RepoSchema } from '../../src/schemas/repo.schema';

test.describe('Repositories CRUD', () => {
  test('POST /user/repos creates repo and returns 201 with valid schema', async ({ client }) => {
    const repoName = `pw-create-${Date.now()}`;
    const userResp = await client.getAuthenticatedUser();
    const { login: owner } = (await userResp.json()) as { login: string };

    try {
      const response = await client.createRepo({ name: repoName, private: true, auto_init: true });

      expect(response.status()).toBe(201);
      const body = await response.json();
      RepoSchema.parse(body);
      expect(body.name).toBe(repoName);
      expect(body.owner.login).toBe(owner);
      expect(body.private).toBe(true);
    } finally {
      await client.deleteRepo(owner, repoName);
    }
  });

  test('GET /repos/:owner/:repo returns 200 with valid schema', async ({ client, testRepo }) => {
    const { owner, repo } = testRepo;

    const response = await client.getRepo(owner, repo);

    expect(response.status()).toBe(200);
    const body = await response.json();
    RepoSchema.parse(body);
    expect(body.name).toBe(repo);
    expect(body.full_name).toBe(`${owner}/${repo}`);
  });

  test('PATCH /repos/:owner/:repo updates description and returns 200', async ({
    client,
    testRepo,
  }) => {
    const { owner, repo } = testRepo;
    const newDescription = 'Updated by Playwright test';

    const response = await client.updateRepo(owner, repo, { description: newDescription });

    expect(response.status()).toBe(200);
    const body = await response.json();
    RepoSchema.parse(body);
    expect(body.description).toBe(newDescription);
  });

  test('DELETE /repos/:owner/:repo returns 204 and subsequent GET returns 404', async ({
    client,
  }) => {
    const repoName = `pw-delete-${Date.now()}`;
    const userResp = await client.getAuthenticatedUser();
    const { login: owner } = (await userResp.json()) as { login: string };

    await client.createRepo({ name: repoName, private: true, auto_init: true });

    try {
      const deleteResp = await client.deleteRepo(owner, repoName);
      expect(deleteResp.status()).toBe(204);

      const verifyResp = await client.getRepo(owner, repoName);
      expect(verifyResp.status()).toBe(404);
    } finally {
      await client.deleteRepo(owner, repoName);
    }
  });
});
