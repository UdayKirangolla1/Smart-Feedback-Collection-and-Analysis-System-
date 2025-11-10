import React from 'react';

export const Input = ({ className, ...props }: { className?: string;[key: string]: any }) => (
  <input className={className} {...props} />
);