import React from 'react';

interface BadgeProps {
  children: React.ReactNode;
  tone?: 'green' | 'amber' | 'neutral';
}

const TONES: Record<NonNullable<BadgeProps['tone']>, string> = {
  green: 'bg-paddock-green/30 text-paddock-green-light border-paddock-green',
  amber: 'bg-paddock-amber/20 text-paddock-amber border-paddock-amber',
  neutral: 'bg-white/5 text-paddock-cream/70 border-white/10',
};

export const Badge: React.FC<BadgeProps> = ({ children, tone = 'neutral' }) => (
  <span className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full border ${TONES[tone]}`}>
    {children}
  </span>
);
