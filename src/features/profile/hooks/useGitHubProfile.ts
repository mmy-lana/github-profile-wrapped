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
      const errObj = err as { status?: number; message?: string };
      if (errObj.status === 404) {
        setError(`User "${username}" was not found on GitHub.`);
      } else {
        setError('Failed to fetch GitHub data. Please try again later.');
      }
      return false;
    }
  }, []);

  return { isLoading, error, user, repos, stats, loadProfile, reset };
}