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

export async function fetchGitHubRepos(username: string): Promise<GitHubRepo[]> {
  const response = await octokit.rest.repos.listForUser({
    username,
    per_page: 100,
    sort: 'updated',
  });
  return response.data as GitHubRepo[];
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

  const topLanguages: LanguageStat[] = Object.entries(languageCounts)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 5)
    .map(([language, count]) => ({
      language,
      count,
      percentage: totalLangRepos > 0 ? Math.round((count / totalLangRepos) * 100) : 0,
      color: LANGUAGE_COLORS[language] || '#a855f7',
    }));

  const topRepo = nonForkRepos.length > 0
    ? [...nonForkRepos].sort((a, b) => b.stargazers_count - a.stargazers_count)[0]
    : null;

  const accountCreated = new Date(user.created_at);
  const accountAgeYears = Math.max(1, new Date().getFullYear() - accountCreated.getFullYear());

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
    accountAgeYears,
    topRepo,
    developerArchetype,
  };
}