import React from 'react';
import type { GitHubUser } from '../types/profile';
import { MapPin, Building, Calendar, ExternalLink } from 'lucide-react';

export interface ProfileHeaderProps {
  user: GitHubUser;
}

export const ProfileHeader: React.FC<ProfileHeaderProps> = ({ user }) => {
  const joinDate = new Date(user.created_at).toLocaleDateString('en-US', {
    month: 'short',
    year: 'numeric',
  });

  return (
    <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 p-6 bg-[#161b22] border border-[#30363d] rounded-2xl">
      <div className="relative">
        <img
          src={user.avatar_url}
          alt={user.login}
          className="w-24 h-24 rounded-full border-2 border-purple-500/50 shadow-neon"
        />
      </div>
      <div className="flex-1 text-center sm:text-left space-y-2">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-2xl font-bold text-white">{user.name || user.login}</h2>
            <p className="text-purple-400 font-mono text-sm">@{user.login}</p>
          </div>
          <a
            href={user.html_url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1.5 text-xs text-gray-300 bg-[#21262d] hover:bg-[#30363d] border border-[#30363d] px-3 py-1.5 rounded-lg transition-colors"
          >
            <span>View Profile</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>

        {user.bio && <p className="text-sm text-gray-300 max-w-xl">{user.bio}</p>}

        <div className="flex flex-wrap items-center justify-center sm:justify-start gap-4 text-xs text-gray-400 pt-2">
          {user.location && (
            <span className="flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-purple-400" />
              {user.location}
            </span>
          )}
          {user.company && (
            <span className="flex items-center gap-1">
              <Building className="w-3.5 h-3.5 text-purple-400" />
              {user.company}
            </span>
          )}
          <span className="flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5 text-purple-400" />
            Joined {joinDate}
          </span>
        </div>
      </div>
    </div>
  );
};