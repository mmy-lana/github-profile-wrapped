import { useState, useCallback } from 'react';
import type { GitHubUser, GitHubRepo, ProfileStats } from '../types/profile';
import { fetchGitHubUser, fetchGitHubRepos, calculateProfileStats } from '../services/githubApi';

export interface UseGitHubProfileReturn {
  isLoading: boolean;
  error: string | null;
  user: GitHubUser | null;
  repos: GitHubRepo[];
  stats: ProfileStats | null;
  loadProfile: (username: string) => Promise<boolean>;
  reset: () => void;
}

export function useGitHubProfile(): UseGitHubProfileReturn {
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [user, setUser] = useState<GitHubUser | null>(null);
  const [repos, setRepos] = useState<GitHubRepo[]>([]);
  const [stats, setStats] = useState<ProfileStats | null>(null);

  const reset = useCallback(() => {
    setUser(null);
    setRepos([]);
    setStats(null);
    setError(null);
    setIsLoading(false);
  }, []);

  const loadProfile = useCallback(async (username: string): Promise<boolean> => {
    if (!username.trim()) {
      setError('Please enter a valid GitHub username.');
      return false;
    }

    setIsLoading(true);
    setError(null);

    try {
      const userData = await fetchGitHubUser(username);
      const repoData = await fetchGitHubRepos(username);
      const calculatedStats = calculateProfileStats(userData, repoData);

      setUser(userData);
      setRepos(repoData);
      setStats(calculatedStats);
      setIsLoading(false);
      return true;
    } catch (err: unknown) {
      setIsLoading(false);
      const errObj = err as {
        status?: number;
        message?: string;
        response?: { headers?: Record<string, string> };
      };
      const readHeader = (name: string): string | undefined => {
        const value = errObj.response?.headers?.[name];
        return value === undefined ? undefined : String(value);
      };
      // REL-001: distinguish GitHub rate limiting (403 with exhausted quota, or 429)
      // from other failures and surface the quota reset time when the API reports it.
      const isRateLimited =
        errObj.status === 429 ||
        (errObj.status === 403 && readHeader('x-ratelimit-remaining') === '0');
      if (isRateLimited) {
        const resetAtSec = Number(readHeader('x-ratelimit-reset'));
        const retryAfterSec = Number(readHeader('retry-after'));
        const waitSec = Number.isFinite(resetAtSec) && resetAtSec > 0
          ? resetAtSec - Date.now() / 1000
          : Number.isFinite(retryAfterSec) && retryAfterSec > 0
            ? retryAfterSec
            : null;
        if (waitSec !== null && waitSec > 0) {
          const waitMinutes = Math.max(1, Math.ceil(waitSec / 60));
          setError(
            `GitHub rate limit reached — try again in ${waitMinutes} minute${waitMinutes === 1 ? '' : 's'}.`
          );
        } else {
          setError('GitHub rate limit reached. Please try again later.');
        }
      } else if (errObj.status === 404) {
        setError(`User "${username}" was not found on GitHub.`);
      } else {
        setError('Failed to fetch GitHub data. Please try again later.');
      }
      return false;
    }
  }, []);

  return { isLoading, error, user, repos, stats, loadProfile, reset };
}