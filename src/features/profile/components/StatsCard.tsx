import React from 'react';
import { Card } from '../../../components/ui/Card';

export interface StatsCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: React.ReactNode;
  glow?: boolean;
}

export const StatsCard: React.FC<StatsCardProps> = ({
  title,
  value,
  subtitle,
  icon,
  glow = false,
}) => {
  return (
    <Card glow={glow} className="flex items-center justify-between">
      <div className="space-y-1">
        <p className="text-xs font-semibold text-gray-400 tracking-wider uppercase">{title}</p>
        <p className="text-3xl font-extrabold text-white tracking-tight">{value}</p>
        {subtitle && <p className="text-xs text-purple-400 font-medium">{subtitle}</p>}
      </div>
      <div className="p-3 bg-purple-500/10 border border-purple-500/20 text-purple-400 rounded-xl">
        {icon}
      </div>
    </Card>
  );
};