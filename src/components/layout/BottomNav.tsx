import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { BookOpen, CalendarDays, LineChart, ListChecks, Rabbit, Users } from 'lucide-react';

const navItems = [
  { path: '/', icon: ListChecks, label: 'Today' },
  { path: '/calendar', icon: CalendarDays, label: 'Calendar' },
  { path: '/progress', icon: LineChart, label: 'Progress' },
  { path: '/compare', icon: Users, label: 'Compare' },
  { path: '/horses', icon: Rabbit, label: 'Horses' },
  { path: '/guide', icon: BookOpen, label: 'Guide' },
];

export const BottomNav: React.FC = () => {
  const location = useLocation();

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-paddock-green/20 border-t border-paddock-green z-40 pb-[env(safe-area-inset-bottom)]">
      <div className="flex items-center justify-around h-16">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;

          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex flex-col items-center justify-center gap-0.5 px-1.5 py-2 rounded-lg transition-colors ${
                isActive ? 'text-paddock-amber' : 'text-paddock-green-light hover:text-paddock-amber/80'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[10px] font-medium">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
};
