import React from 'react';

interface PageHeaderProps {
  title: string;
  subtitle?: string;
}

export const PageHeader: React.FC<PageHeaderProps> = ({ title, subtitle }) => (
  <div className="mb-6">
    <h1 className="text-2xl font-bold text-paddock-cream">{title}</h1>
    {subtitle && <p className="text-paddock-green-light mt-1">{subtitle}</p>}
  </div>
);
