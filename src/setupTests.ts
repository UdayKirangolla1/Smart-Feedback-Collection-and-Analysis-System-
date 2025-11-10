import '@testing-library/jest-dom';

// Polyfill for TextEncoder
if (typeof TextEncoder === 'undefined') {
  // @ts-ignore
  const { TextEncoder } = require('util');
  // @ts-ignore
  global.TextEncoder = TextEncoder;
}