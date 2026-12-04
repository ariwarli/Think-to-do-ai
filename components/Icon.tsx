import React from 'react';
import * as Lucide from 'lucide-react';

interface IconProps {
  name: string;
  size?: number;
  className?: string;
}

export const Icon: React.FC<IconProps> = ({ name, size = 24, className }) => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const LucideIcon = (Lucide as any)[name];

  if (!LucideIcon) {
    return null;
  }

  return <LucideIcon size={size} className={className} strokeWidth={2.5} />;
};