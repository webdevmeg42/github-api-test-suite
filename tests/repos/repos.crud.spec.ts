import { test, expect } from '../../src/fixtures/github.fixtures';
import { RepoSchema } from '../../src/schemas/repo.schema';

test.describe('Repositories CRUD', () => {
  test('POST /user/repos creates repo and returns 201 with valid schema', async ({ client }) => {
    const repoName = `pw-create-${Date.now()}`;
    const response = await client.createRepo({ name: repoName, private: true, auto_init: true });

    expect(response.status()).toBe(201);
    const body = await response.json();
    RepoSchema.parse(body);
    expect(body.name).toBe(repoName);
    expect(body.private).toBe(true);

    await client.deleteRepo(body.owner.login, repoName);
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
    const createResp = await client.createRepo({ name: repoName, private: true, auto_init: true });
    const { owner: { login: owner } } = (await createResp.json()) as { owner: { login: string } };

    const deleteResp = await client.deleteRepo(owner, repoName);
    expect(deleteResp.status()).toBe(204);

    const verifyResp = await client.getRepo(owner, repoName);
    expect(verifyResp.status()).toBe(404);
  });
});
