import React from 'react';
import { Icon } from '@shared/ui';

interface GuestAccessCardProps {
  icon: string;
  title: string;
  description: string;
  onClick: () => void;
}

export const GuestAccessCard: React.FC<GuestAccessCardProps> = ({
  icon,
  title,
  description,
  onClick,
}) => {
  return (
    <div
      onClick={onClick}
      className="bg-sidebar border border-card-border rounded-lg p-6 text-center cursor-pointer hover:bg-slate-700 hover:border-accent transition-all duration-300 transform hover:-translate-y-1 group"
    >
      <div className="bg-background inline-block p-4 rounded-full border-2 border-card-border group-hover:border-accent transition-colors">
        <Icon name={icon} className="h-8 w-8 text-accent" />
      </div>
      <h3 className="text-xl font-semibold mt-4 text-text-primary">{title}</h3>
      <p className="text-sm text-text-secondary mt-2">{description}</p>
    </div>
  );
};
