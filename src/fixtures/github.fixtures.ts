import { test as base, request as playwrightRequest } from '@playwright/test';
import { GitHubClient } from '../client/github-client';
import { Issue } from '../schemas/issue.schema';

const GITHUB_HEADERS = {
  Accept: 'application/vnd.github+json',
  'X-GitHub-Api-Version': '2022-11-28',
};

type TestRepo = { owner: string; repo: string };
type TestIssue = { owner: string; repo: string; number: number };

type Fixtures = {
  client: GitHubClient;
  testRepo: TestRepo;
  testIssue: TestIssue;
};

export const test = base.extend<Fixtures>({
  // eslint-disable-next-line no-empty-pattern
  client: async ({}, use) => {
    const token = process.env['GITHUB_TOKEN'];
    if (!token) throw new Error('GITHUB_TOKEN env var is required — copy .env.example to .env');

    const ctx = await playwrightRequest.newContext({
      extraHTTPHeaders: { Authorization: `Bearer ${token}`, ...GITHUB_HEADERS },
    });

    await use(new GitHubClient(ctx));
    await ctx.dispose();
  },

  testRepo: async ({ client }, use) => {
    const repoName = `pw-test-${Date.now()}`;

    const userResp = await client.getAuthenticatedUser();
    const { login: owner } = (await userResp.json()) as { login: string };

    const createResp = await client.createRepo({ name: repoName, private: true, auto_init: true });
    if (createResp.status() !== 201) {
      throw new Error(`testRepo fixture: failed to create repo — ${await createResp.text()}`);
    }

    try {
      await use({ owner, repo: repoName });
    } finally {
      await client.deleteRepo(owner, repoName);
    }
  },

  testIssue: async ({ client, testRepo }, use) => {
    const { owner, repo } = testRepo;

    const createResp = await client.createIssue(owner, repo, {
      title: 'Test issue — Playwright fixture',
      body: 'Created by test fixture. Safe to delete.',
    });
    if (createResp.status() !== 201) {
      throw new Error(`testIssue fixture: failed to create issue — ${await createResp.text()}`);
    }

    const issue = (await createResp.json()) as Issue;

    try {
      await use({ owner, repo, number: issue.number });
    } finally {
      await client.updateIssue(owner, repo, issue.number, { state: 'closed' });
    }
  },
});

export { expect } from '@playwright/test';
