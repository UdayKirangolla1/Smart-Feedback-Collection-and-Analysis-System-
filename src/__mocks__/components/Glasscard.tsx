import React from 'react';

export const GlassCard = ({ children, className }: { children: React.ReactNode; className?: string }) => (
  <div className={className} data-testid="glass-card">
    {children}
  </div>
);