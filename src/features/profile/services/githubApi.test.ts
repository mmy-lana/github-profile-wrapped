import { describe, expect, it, vi } from 'vitest';
import type { GitHubRepo, GitHubUser } from '../types/profile';

// Mock @octokit/rest so fetchGitHubRepos pagination can be exercised with
// GitHub-faithful paginated fixtures without hitting the live API.
const mockPaginateIterator = vi.hoisted(() => vi.fn());

vi.mock('@octokit/rest', () => {
  class MockOctokit {
    rest = {
      users: { getByUsername: vi.fn() },
      repos: { listForUser: vi.fn() },
    };
    paginate = { iterator: mockPaginateIterator };
  }
  return { Octokit: MockOctokit };
});

import { calculateProfileStats, fetchGitHubRepos, sortReposByStars, MAX_REPOS_FETCHED } from './githubApi';

function makeUser(publicRepos: number): GitHubUser {
  return {
    login: 'fixture-user',
    id: 1,
    avatar_url: 'https://example.com/avatar.png',
    html_url: 'https://github.com/fixture-user',
    name: 'Fixture User',
    company: null,
    blog: null,
    location: null,
    bio: null,
    public_repos: publicRepos,
    public_gists: 0,
    followers: 0,
    following: 0,
    created_at: '2020-01-01T00:00:00Z',
  };
}

function makeRepo(overrides: Partial<GitHubRepo> & { id: number; name: string }): GitHubRepo {
  return {
    full_name: `fixture-user/${overrides.name}`,
    html_url: `https://github.com/fixture-user/${overrides.name}`,
    description: null,
    fork: false,
    created_at: '2021-01-01T00:00:00Z',
    updated_at: '2026-01-01T00:00:00Z',
    pushed_at: '2026-01-01T00:00:00Z',
    stargazers_count: 0,
    watchers_count: 0,
    language: null,
    forks_count: 0,
    open_issues_count: 0,
    ...overrides,
  };
}

describe('calculateProfileStats — 4-repo fixture (post-fix baseline, expect 19/3/4/TypeScript)', () => {
  it('computes totals across all non-fork repos', () => {
    const user = makeUser(4);
    const repos = [
      makeRepo({ id: 1, name: 'ts-app', language: 'TypeScript', stargazers_count: 10, forks_count: 2 }),
      makeRepo({ id: 2, name: 'ts-lib', language: 'TypeScript', stargazers_count: 5, forks_count: 1 }),
      makeRepo({ id: 3, name: 'py-tool', language: 'Python', stargazers_count: 3, forks_count: 0 }),
      makeRepo({ id: 4, name: 'go-svc', language: 'Go', stargazers_count: 1, forks_count: 0 }),
    ];

    const stats = calculateProfileStats(user, repos);

    expect(stats.totalStars).toBe(19);
    expect(stats.totalForks).toBe(3);
    expect(stats.totalRepos).toBe(4);
    expect(stats.primaryLanguage).toBe('TypeScript');
    expect(stats.topRepo?.name).toBe('ts-app');
  });
});

describe('calculateProfileStats — 7-repo / 6-language fixture', () => {
  // TS×2, Python/Go/Rust/Java/C ×1. Language-list completeness (BUG-002:
  // "Other" row, no silent drop, percentages sum to 100) — the assertions
  // deferred from BATCH-01 — now live here.
  it('computes totals over all 7 repos across 6 languages', () => {
    const user = makeUser(7);
    const repos = [
      makeRepo({ id: 1, name: 'ts-a', language: 'TypeScript', stargazers_count: 7, forks_count: 3 }),
      makeRepo({ id: 2, name: 'ts-b', language: 'TypeScript', stargazers_count: 6, forks_count: 2 }),
      makeRepo({ id: 3, name: 'py-a', language: 'Python', stargazers_count: 5, forks_count: 1 }),
      makeRepo({ id: 4, name: 'go-a', language: 'Go', stargazers_count: 4, forks_count: 1 }),
      makeRepo({ id: 5, name: 'rs-a', language: 'Rust', stargazers_count: 3, forks_count: 0 }),
      makeRepo({ id: 6, name: 'java-a', language: 'Java', stargazers_count: 2, forks_count: 0 }),
      makeRepo({ id: 7, name: 'c-a', language: 'C', stargazers_count: 1, forks_count: 0 }),
    ];

    const stats = calculateProfileStats(user, repos);

    expect(stats.totalStars).toBe(28);
    expect(stats.totalForks).toBe(7);
    expect(stats.totalRepos).toBe(7);
    expect(stats.primaryLanguage).toBe('TypeScript');
    expect(stats.topLanguages[0]).toMatchObject({ language: 'TypeScript', count: 2 });
  });

  it('represents every language via top-5 rows plus an explicit "Other" row (BUG-002)', () => {
    const user = makeUser(7);
    const repos = [
      makeRepo({ id: 1, name: 'ts-a', language: 'TypeScript', stargazers_count: 7, forks_count: 3 }),
      makeRepo({ id: 2, name: 'ts-b', language: 'TypeScript', stargazers_count: 6, forks_count: 2 }),
      makeRepo({ id: 3, name: 'py-a', language: 'Python', stargazers_count: 5, forks_count: 1 }),
      makeRepo({ id: 4, name: 'go-a', language: 'Go', stargazers_count: 4, forks_count: 1 }),
      makeRepo({ id: 5, name: 'rs-a', language: 'Rust', stargazers_count: 3, forks_count: 0 }),
      makeRepo({ id: 6, name: 'java-a', language: 'Java', stargazers_count: 2, forks_count: 0 }),
      makeRepo({ id: 7, name: 'c-a', language: 'C', stargazers_count: 1, forks_count: 0 }),
    ];

    const stats = calculateProfileStats(user, repos);

    // 6 languages → top 5 rows + "Other (1 language)" carrying the dropped "C".
    expect(stats.topLanguages).toHaveLength(6);
    expect(stats.topLanguages[5]).toMatchObject({ language: 'Other (1 language)', count: 1 });
    // No language silently dropped: counts account for every language repo.
    expect(stats.topLanguages.reduce((acc, l) => acc + l.count, 0)).toBe(7);
    // Displayed percentages sum to exactly 100%.
    expect(stats.topLanguages.reduce((acc, l) => acc + l.percentage, 0)).toBe(100);
  });

  it('has no "Other" row for ≤5 languages and still sums to 100%', () => {
    const user = makeUser(4);
    const repos = [
      makeRepo({ id: 1, name: 'ts-app', language: 'TypeScript', stargazers_count: 10 }),
      makeRepo({ id: 2, name: 'ts-lib', language: 'TypeScript', stargazers_count: 5 }),
      makeRepo({ id: 3, name: 'py-tool', language: 'Python', stargazers_count: 3 }),
      makeRepo({ id: 4, name: 'go-svc', language: 'Go', stargazers_count: 1 }),
    ];

    const stats = calculateProfileStats(user, repos);

    expect(stats.topLanguages.map((l) => l.language)).toEqual(['TypeScript', 'Python', 'Go']);
    expect(stats.topLanguages.reduce((acc, l) => acc + l.percentage, 0)).toBe(100);
  });
});

describe('sortReposByStars — "Top Repositories" ordering (CONTENT-003)', () => {
  it('orders by stars, not by last update, matching the Crown Jewel pick', () => {
    const repos = [
      makeRepo({ id: 1, name: 'recent-low', stargazers_count: 1, updated_at: '2026-06-01T00:00:00Z' }),
      makeRepo({ id: 2, name: 'stale-high', stargazers_count: 100, updated_at: '2024-01-01T00:00:00Z' }),
      makeRepo({ id: 3, name: 'mid', stargazers_count: 50, updated_at: '2025-01-01T00:00:00Z' }),
    ];

    const sorted = sortReposByStars(repos);

    expect(sorted.map((r) => r.name)).toEqual(['stale-high', 'mid', 'recent-low']);
    // The "Crown Jewel" pick is the head of this same ordering.
    expect(calculateProfileStats(makeUser(3), repos).topRepo?.name).toBe('stale-high');
    // The fetch order is not mutated.
    expect(repos.map((r) => r.name)).toEqual(['recent-low', 'stale-high', 'mid']);
  });
});

describe('calculateProfileStats — fork exclusion', () => {
  it('ignores forked repos in star and fork totals', () => {
    const user = makeUser(2);
    const repos = [
      makeRepo({ id: 1, name: 'original', language: 'TypeScript', stargazers_count: 5, forks_count: 1 }),
      makeRepo({ id: 2, name: 'fork', fork: true, language: 'TypeScript', stargazers_count: 99, forks_count: 42 }),
    ];

    const stats = calculateProfileStats(user, repos);

    expect(stats.totalStars).toBe(5);
    expect(stats.totalForks).toBe(1);
  });
});

describe('fetchGitHubRepos — 120-repo paginated fixture (BUG-001 regression)', () => {
  it('aggregates every page so totals show 300 stars across 120 repos', async () => {
    // GitHub-faithful pagination: page 1 = 100 repos × 1 star, page 2 = 20
    // repos × 10 stars, with a Link rel="next" header on page 1.
    const page1 = Array.from({ length: 100 }, (_, i) =>
      makeRepo({ id: i + 1, name: `p1-repo-${i + 1}`, language: 'TypeScript', stargazers_count: 1, forks_count: 0 }),
    );
    const page2 = Array.from({ length: 20 }, (_, i) =>
      makeRepo({ id: 100 + i + 1, name: `p2-repo-${i + 1}`, language: 'TypeScript', stargazers_count: 10, forks_count: 1 }),
    );
    mockPaginateIterator.mockImplementation(async function* () {
      yield { data: page1, status: 200, headers: { link: '<https://api.github.com/user/1/repos?page=2>; rel="next"' } };
      yield { data: page2, status: 200, headers: {} };
    });

    const repos = await fetchGitHubRepos('fixture-user');
    expect(repos).toHaveLength(120);

    const stats = calculateProfileStats(makeUser(120), repos);
    expect(stats.totalStars).toBe(300); // 100×1 + 20×10 — NOT the old truncated 100
    expect(stats.totalForks).toBe(20);
    expect(stats.totalRepos).toBe(120);
    expect(stats.topRepo?.stargazers_count).toBe(10);
  });

  it('stops at the documented cap of 1000 repos', async () => {
    mockPaginateIterator.mockImplementation(async function* () {
      for (let page = 0; page < 11; page++) {
        yield {
          data: Array.from({ length: 100 }, (_, i) =>
            makeRepo({ id: page * 100 + i + 1, name: `repo-${page * 100 + i + 1}` }),
          ),
          status: 200,
          headers: {},
        };
      }
    });

    const repos = await fetchGitHubRepos('fixture-user');
    expect(repos).toHaveLength(MAX_REPOS_FETCHED);
    expect(repos).toHaveLength(1000);
  });
});
