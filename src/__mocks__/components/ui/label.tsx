import React from 'react';

export const Label = ({ children, className, ...props }: { children: React.ReactNode; className?: string;[key: string]: any }) => (
  <label className={className} {...props}>
    {children}
  </label>
);