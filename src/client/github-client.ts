import { APIRequestContext, APIResponse } from '@playwright/test';

const BASE = 'https://api.github.com';

type CreateRepoData = {
  name: string;
  private?: boolean;
  description?: string;
  auto_init?: boolean;
};

type UpdateRepoData = {
  name?: string;
  description?: string;
  private?: boolean;
};

type CreateIssueData = {
  title: string;
  body?: string;
};

type UpdateIssueData = {
  title?: string;
  body?: string;
  state?: 'open' | 'closed';
};

type SearchParams = {
  per_page?: number;
  page?: number;
};

export class GitHubClient {
  constructor(private readonly request: APIRequestContext) {}

  private repoPath(owner: string, repo: string): string {
    return `${BASE}/repos/${owner}/${repo}`;
  }

  getAuthenticatedUser(): Promise<APIResponse> {
    return this.request.get(`${BASE}/user`);
  }

  getUser(username: string): Promise<APIResponse> {
    return this.request.get(`${BASE}/users/${username}`);
  }

  createRepo(data: CreateRepoData): Promise<APIResponse> {
    return this.request.post(`${BASE}/user/repos`, { data });
  }

  getRepo(owner: string, repo: string): Promise<APIResponse> {
    return this.request.get(this.repoPath(owner, repo));
  }

  updateRepo(owner: string, repo: string, data: UpdateRepoData): Promise<APIResponse> {
    return this.request.patch(this.repoPath(owner, repo), { data });
  }

  deleteRepo(owner: string, repo: string): Promise<APIResponse> {
    return this.request.delete(this.repoPath(owner, repo));
  }

  createIssue(owner: string, repo: string, data: CreateIssueData): Promise<APIResponse> {
    return this.request.post(`${this.repoPath(owner, repo)}/issues`, { data });
  }

  listIssues(owner: string, repo: string): Promise<APIResponse> {
    return this.request.get(`${this.repoPath(owner, repo)}/issues`);
  }

  getIssue(owner: string, repo: string, number: number): Promise<APIResponse> {
    return this.request.get(`${this.repoPath(owner, repo)}/issues/${number}`);
  }

  updateIssue(
    owner: string,
    repo: string,
    number: number,
    data: UpdateIssueData,
  ): Promise<APIResponse> {
    return this.request.patch(`${this.repoPath(owner, repo)}/issues/${number}`, { data });
  }

  createIssueComment(
    owner: string,
    repo: string,
    number: number,
    body: string,
  ): Promise<APIResponse> {
    return this.request.post(`${this.repoPath(owner, repo)}/issues/${number}/comments`, {
      data: { body },
    });
  }

  searchRepos(query: string, params: SearchParams = {}): Promise<APIResponse> {
    return this.request.get(`${BASE}/search/repositories`, {
      params: { q: query, ...params },
    });
  }

  searchIssues(query: string, params: SearchParams = {}): Promise<APIResponse> {
    return this.request.get(`${BASE}/search/issues`, {
      params: { q: query, ...params },
    });
  }
}
