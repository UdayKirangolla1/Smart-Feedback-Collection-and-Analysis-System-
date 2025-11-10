import React from 'react';
import { render, screen } from '@testing-library/react';
import App from './App';

// Mock the Supabase client
jest.mock('./integrations/supabase/client', () => ({
  supabase: {
    auth: {
      getUser: jest.fn(),
      onAuthStateChange: jest.fn(() => ({
        data: { subscription: { unsubscribe: jest.fn() } }
      }))
    }
  }
}));

// Mock child components
jest.mock('./pages/Index', () => () => <div data-testid="index-page">Index Page</div>);
jest.mock('./pages/Auth', () => () => <div data-testid="auth-page">Auth Page</div>);
jest.mock('./pages/Dashboard', () => () => <div data-testid="dashboard-page">Dashboard Page</div>);
jest.mock('./pages/Admin', () => () => <div data-testid="admin-page">Admin Page</div>);
jest.mock('./pages/Notfound', () => () => <div>Not Found</div>);

describe('App', () => {
  test('renders without crashing', () => {
    render(<App />);
    expect(screen.getByText(/feedback/i)).toBeInTheDocument();
  });

  test('renders routes correctly', () => {
    render(<App />);
    expect(screen.getByTestId('index-page')).toBeInTheDocument();
  });
});
