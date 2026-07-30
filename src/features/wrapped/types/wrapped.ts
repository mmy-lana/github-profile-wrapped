import type { GitHubRepo, GitHubUser, ProfileStats } from "../../profile/types/profile";

export type SlideType = 'intro' | 'stars' | 'languages' | 'top_repo' | 'archetype' | 'summary';

export interface WrappedSlideData {
  id: SlideType;
  title: string;
  subtitle: string;
  accentColor: string;
}

export interface WrappedPayload {
  user: GitHubUser;
  stats: ProfileStats;
  repos: GitHubRepo[];
}