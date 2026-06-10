# GitHub API Test Suite

![CI](https://github.com/webdevmeg42/github-api-test-suite/actions/workflows/ci.yml/badge.svg)

A portfolio-grade API test suite built with **Playwright** and **TypeScript**, testing the real GitHub REST API. Covers 23 tests across four domains with full CRUD lifecycle coverage, Zod schema validation, fixture-based resource isolation, and GitHub Actions CI.

## Why I built this

API testing is a core SDET skill, and I wanted a project that shows the full picture: typed HTTP client, runtime schema validation, clean setup/teardown, edge case coverage, and CI that runs on every push. The GitHub API is well-documented, has real write operations, and produces responses complex enough to make schema validation meaningful.

## What it tests

| Domain | Tests | Coverage |
|---|---|---|
| Users | 4 | Auth validation, public profile schema, 401, 404 |
| Repositories | 7 | Full CRUD lifecycle, 422 validation, 404 |
| Issues | 8 | Create, list, read, update, comment, close, 422, 404 |
| Search | 4 | Results schema, pagination, 422, rate-limit headers |

## Tech stack

- [Playwright](https://playwright.dev/) — test runner and `APIRequestContext`
- [TypeScript](https://www.typescriptlang.org/) — strict mode, `noUncheckedIndexedAccess`
- [Zod](https://zod.dev/) — runtime schema validation with inferred TS types
- [ESLint](https://eslint.org/) + [Prettier](https://prettier.io/) — linting and formatting
- [GitHub Actions](https://docs.github.com/en/actions) — CI on every push and PR

## Setup

```bash
git clone https://github.com/webdevmeg42/github-api-test-suite.git
cd github-api-test-suite
npm install
cp .env.example .env
# Edit .env and set GITHUB_TOKEN (see Auth section below)
```

## Auth

Tests create and delete real GitHub repositories and issues, so a Personal Access Token with the right scopes is required.

**Create a PAT:**
1. Go to GitHub → Settings → Developer settings → Personal access tokens → Tokens (classic)
2. Click **Generate new token (classic)**
3. Select scopes: `repo` and `delete_repo`
4. Copy the token and paste it into `.env` as `GITHUB_TOKEN`

**For CI (GitHub Actions):**
1. Go to your forked repo → Settings → Secrets and variables → Actions
2. Click **New repository secret**
3. Name: `GH_TOKEN`, Value: your PAT
4. The workflow maps `GH_TOKEN` → `GITHUB_TOKEN` automatically

> Note: Do not use the auto-provided `GITHUB_TOKEN` in Actions — it lacks `delete_repo` scope and tests will fail to clean up.

## Running tests

```bash
# Run all tests
npm test

# Run a single domain
npx playwright test tests/repos/

# Run with visible output
npx playwright test --reporter=list

# Typecheck + lint + test (same as CI)
npm run ci
```

## Sample output

```
Running 23 tests using 1 worker

  ✓  users.spec.ts > Users API > GET /user returns 200 and valid schema when authenticated
  ✓  users.spec.ts > Users API > GET /user returns 401 with an invalid token
  ✓  users.spec.ts > Users API > GET /users/:username returns 200 and valid public user schema
  ✓  users.spec.ts > Users API > GET /users/:username returns 404 for a nonexistent user
  ✓  repos.crud.spec.ts > Repositories CRUD > POST /user/repos creates repo and returns 201 with valid schema
  ✓  repos.crud.spec.ts > Repositories CRUD > GET /repos/:owner/:repo returns 200 with valid schema
  ✓  repos.crud.spec.ts > Repositories CRUD > PATCH /repos/:owner/:repo updates description and returns 200
  ✓  repos.crud.spec.ts > Repositories CRUD > DELETE /repos/:owner/:repo returns 204 and subsequent GET returns 404
  ...

  23 passed (42s)
```
