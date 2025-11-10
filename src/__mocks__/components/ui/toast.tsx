import React from 'react';

export const Toast = ({ children, className }: { children: React.ReactNode; className?: string }) => (
  <div className={className}>
    {children}
  </div>
);

export const Toaster = () => <div data-testid="toaster" />;