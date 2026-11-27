import React from 'react';
import type { GitHubUser, ProfileStats } from '../../profile/types/profile';
import { Star, Code2, GitFork, Trophy, Share2 } from 'lucide-react';
import { Button } from '../../../components/ui/Button';

export interface SummarySlideProps {
  user: GitHubUser;
  stats: ProfileStats;
  onShare?: () => void;
}

export const SummarySlide: React.FC<SummarySlideProps> = ({ user, stats, onShare }) => {
  return (
    <div className="w-full text-center space-y-6">
      <div className="inline-block p-1 bg-gradient-to-r from-purple-500 to-indigo-500 rounded-full">
        <img
          src={user.avatar_url}
          alt={user.login}
          className="w-20 h-20 rounded-full border-2 border-[#161b22]"
        />
      </div>

      <div>
        {/* CONTENT-001: stats are all-time, so the heading must say so; the
            edition year is derived, never hard-coded. */}
        <h3 className="text-2xl font-bold text-white">
          {user.name || user.login}&apos;s GitHub Wrapped — Lifetime Stats
        </h3>
        <p className="text-purple-400 text-sm font-medium">
          {new Date().getFullYear()} edition · {stats.developerArchetype}
        </p>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div className="p-3 bg-[#0d1117] border border-[#30363d] rounded-xl text-center">
          <Star className="w-4 h-4 text-purple-400 mx-auto mb-1" />
          <p className="text-lg font-bold text-white">{stats.totalStars}</p>
          <p className="text-[10px] text-gray-400 uppercase">Total Stars</p>
        </div>
        <div className="p-3 bg-[#0d1117] border border-[#30363d] rounded-xl text-center">
          <GitFork className="w-4 h-4 text-purple-400 mx-auto mb-1" />
          <p className="text-lg font-bold text-white">{stats.totalForks}</p>
          <p className="text-[10px] text-gray-400 uppercase">Forks</p>
        </div>
        <div className="p-3 bg-[#0d1117] border border-[#30363d] rounded-xl text-center">
          <Code2 className="w-4 h-4 text-purple-400 mx-auto mb-1" />
          <p className="text-lg font-bold text-white">{stats.primaryLanguage}</p>
          <p className="text-[10px] text-gray-400 uppercase">Top Language</p>
        </div>
      </div>

      {stats.topRepo && (
        <div className="p-3 bg-purple-500/10 border border-purple-500/30 rounded-xl text-left">
          <p className="text-xs text-purple-400 font-semibold flex items-center gap-1 mb-1">
            <Trophy className="w-3.5 h-3.5" /> Featured Repository
          </p>
          <p className="text-sm font-bold text-white">{stats.topRepo.name}</p>
          <p className="text-xs text-gray-400 line-clamp-1">{stats.topRepo.description || 'No description provided.'}</p>
        </div>
      )}

      {onShare && (
        <Button variant="primary" glow onClick={onShare} leftIcon={<Share2 className="w-4 h-4" />}>
          Celebrate & Share
        </Button>
      )}
    </div>
  );
};