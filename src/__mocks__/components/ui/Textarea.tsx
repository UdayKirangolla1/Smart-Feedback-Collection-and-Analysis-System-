import React from 'react';

export const Textarea = ({ className, ...props }: { className?: string;[key: string]: any }) => (
  <textarea className={className} {...props} />
);