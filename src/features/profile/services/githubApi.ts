import { Octokit } from '@octokit/rest';
import type { GitHubUser, GitHubRepo, ProfileStats, LanguageStat } from '../types/profile';

const octokit = new Octokit();

const LANGUAGE_COLORS: Record<string, string> = {
  TypeScript: '#3178c6',
  JavaScript: '#f1e05a',
  Python: '#3572A5',
  Rust: '#dea584',
  Go: '#00ADD8',
  HTML: '#e34c26',
  CSS: '#563d7c',
  Java: '#b07219',
  'C++': '#f34b7d',
  C: '#555555',
  PHP: '#4F5D95',
  Ruby: '#701516',
  Swift: '#F05138',
  Kotlin: '#A97BFF',
  Dart: '#00B4AB',
};

export async function fetchGitHubUser(username: string): Promise<GitHubUser> {
  const response = await octokit.rest.users.getByUsername({ username });
  return response.data as GitHubUser;
}

/**
 * Upper bound on repositories fetched per profile: 10 pages x 100 per_page.
 * Keeps request volume predictable within the unauthenticated GitHub API
 * quota (60 req/hr/IP). All repo-derived totals are computed over this
 * complete, capped set — never a silently truncated first page.
 */
export const MAX_REPOS_FETCHED = 1000;

export async function fetchGitHubRepos(username: string): Promise<GitHubRepo[]> {
  const repos: GitHubRepo[] = [];
  for await (const response of octokit.paginate.iterator(
    octokit.rest.repos.listForUser,
    { username, per_page: 100, sort: 'updated' },
  )) {
    for (const repo of response.data as GitHubRepo[]) {
      if (repos.length >= MAX_REPOS_FETCHED) return repos;
      repos.push(repo);
    }
  }
  return repos;
}

/**
 * Star-descending copy of a repo list — the single definition of "top" behind
 * every "Top Repositories" surface (dashboard grid and the "Crown Jewel" pick),
 * so both share one ordering notion. GitHub's repo listing API cannot sort by
 * stars server-side, so this is applied client-side after fetch.
 */
export function sortReposByStars(repos: GitHubRepo[]): GitHubRepo[] {
  return [...repos].sort((a, b) => b.stargazers_count - a.stargazers_count);
}

export function calculateProfileStats(user: GitHubUser, repos: GitHubRepo[]): ProfileStats {
  const nonForkRepos = repos.filter((r) => !r.fork);
  
  const totalStars = nonForkRepos.reduce((acc, repo) => acc + repo.stargazers_count, 0);
  const totalForks = nonForkRepos.reduce((acc, repo) => acc + repo.forks_count, 0);

  const languageCounts: Record<string, number> = {};
  nonForkRepos.forEach((repo) => {
    if (repo.language) {
      languageCounts[repo.language] = (languageCounts[repo.language] || 0) + 1;
    }
  });

  const totalLangRepos = Object.values(languageCounts).reduce((a, b) => a + b, 0);

  const sortedLangs = Object.entries(languageCounts).sort(([, a], [, b]) => b - a);

  // BUG-002: languages beyond the top 5 are aggregated into an explicit
  // "Other (n languages)" row instead of being silently dropped, so the
  // breakdown is complete for polyglot profiles.
  const shownLangs = sortedLangs.slice(0, 5);
  const otherLangs = sortedLangs.slice(5);
  if (otherLangs.length > 0) {
    shownLangs.push([
      `Other (${otherLangs.length} ${otherLangs.length === 1 ? 'language' : 'languages'})`,
      otherLangs.reduce((acc, [, count]) => acc + count, 0),
    ]);
  }

  // Largest-remainder rounding: displayed percentages always sum to exactly
  // 100% (when at least one repo has a language) instead of drifting with
  // per-row rounding.
  const rawPercentages = shownLangs.map(([, count]) =>
    totalLangRepos > 0 ? (count / totalLangRepos) * 100 : 0,
  );
  const percentages = rawPercentages.map((p) => Math.floor(p));
  let remainder = 100 - percentages.reduce((a, b) => a + b, 0);
  const byRemainder = rawPercentages
    .map((p, i) => ({ frac: p - Math.floor(p), i }))
    .sort((a, b) => b.frac - a.frac);
  for (let i = 0; remainder > 0 && i < byRemainder.length; i++, remainder--) {
    percentages[byRemainder[i].i] += 1;
  }

  const topLanguages: LanguageStat[] = shownLangs.map(([language, count], i) => ({
    language,
    count,
    percentage: percentages[i],
    color: language.startsWith('Other (') ? '#8b949e' : LANGUAGE_COLORS[language] || '#a855f7',
  }));

  const topRepo = sortReposByStars(nonForkRepos)[0] ?? null;

  let developerArchetype = 'Code Crafter';
  const primaryLang = topLanguages[0]?.language || 'General';

  if (totalStars > 100) developerArchetype = 'Open Source Icon';
  else if (primaryLang === 'TypeScript' || primaryLang === 'JavaScript') developerArchetype = 'Full-Stack Wizard';
  else if (primaryLang === 'Rust' || primaryLang === 'Go' || primaryLang === 'C++') developerArchetype = 'Systems Architect';
  else if (primaryLang === 'Python') developerArchetype = 'Data & AI Specialist';

  return {
    totalStars,
    totalForks,
    topLanguages,
    primaryLanguage: primaryLang,
    totalRepos: user.public_repos,
    topRepo,
    developerArchetype,
  };
}