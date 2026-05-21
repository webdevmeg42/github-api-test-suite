import { test, expect } from '../../src/fixtures/github.fixtures';
import { IssueSchema, CommentSchema } from '../../src/schemas/issue.schema';

test.describe('Issues CRUD', () => {
  test('POST /repos/:owner/:repo/issues creates issue and returns 201 with valid schema', async ({
    client,
    testRepo,
  }) => {
    const { owner, repo } = testRepo;

    const response = await client.createIssue(owner, repo, {
      title: 'Test issue created by Playwright',
      body: 'This is a test issue body.',
    });

    expect(response.status()).toBe(201);
    const body = await response.json();
    IssueSchema.parse(body);
    expect(body.title).toBe('Test issue created by Playwright');
    expect(body.state).toBe('open');

    await client.updateIssue(owner, repo, body.number, { state: 'closed' });
  });

  test('GET /repos/:owner/:repo/issues returns 200 with array of issues', async ({
    client,
    testIssue,
  }) => {
    const { owner, repo } = testIssue;

    const response = await client.listIssues(owner, repo);

    expect(response.status()).toBe(200);
    const body = await response.json();
    expect(Array.isArray(body)).toBe(true);
    if (body.length > 0) {
      IssueSchema.parse(body[0]);
    }
  });

  test('GET /repos/:owner/:repo/issues/:number returns single issue with valid schema', async ({
    client,
    testIssue,
  }) => {
    const { owner, repo, number } = testIssue;

    const response = await client.getIssue(owner, repo, number);

    expect(response.status()).toBe(200);
    const body = await response.json();
    IssueSchema.parse(body);
    expect(body.number).toBe(number);
  });

  test('PATCH /repos/:owner/:repo/issues/:number updates the title', async ({
    client,
    testIssue,
  }) => {
    const { owner, repo, number } = testIssue;
    const newTitle = 'Updated title by Playwright';

    const response = await client.updateIssue(owner, repo, number, { title: newTitle });

    expect(response.status()).toBe(200);
    const body = await response.json();
    IssueSchema.parse(body);
    expect(body.title).toBe(newTitle);
  });

  test('POST /repos/:owner/:repo/issues/:number/comments adds a comment', async ({
    client,
    testIssue,
  }) => {
    const { owner, repo, number } = testIssue;

    const response = await client.createIssueComment(
      owner,
      repo,
      number,
      'Comment added by Playwright',
    );

    expect(response.status()).toBe(201);
    const body = await response.json();
    CommentSchema.parse(body);
    expect(body.body).toBe('Comment added by Playwright');
  });

  test('PATCH issue state to closed returns 200 with state closed and closed_at set', async ({
    client,
    testIssue,
  }) => {
    const { owner, repo, number } = testIssue;

    const response = await client.updateIssue(owner, repo, number, { state: 'closed' });

    expect(response.status()).toBe(200);
    const body = await response.json();
    expect(body.state).toBe('closed');
    expect(body.closed_at).not.toBeNull();
  });
});
