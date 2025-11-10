import React from 'react';

export const Button = ({ children, className, ...props }: { children: React.ReactNode; className?: string;[key: string]: any }) => (
  <button className={className} {...props}>
    {children}
  </button>
);