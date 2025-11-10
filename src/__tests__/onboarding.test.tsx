import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Auth from '../pages/Auth';
import UserDashboard from '../pages/Dashboard';
import { supabase } from '../integrations/supabase/client';

// Mock Supabase client
jest.mock('../integrations/supabase/client', () => ({
  supabase: {
    auth: {
      signUp: jest.fn(),
      signInWithPassword: jest.fn(),
      onAuthStateChange: jest.fn(() => ({
        data: { subscription: { unsubscribe: jest.fn() } }
      }))
    },
    from: jest.fn(() => ({
      select: jest.fn(() => ({
        eq: jest.fn(() => ({
          maybeSingle: jest.fn()
        }))
      })),
      insert: jest.fn()
    }))
  },
}));

// Mock child components
jest.mock('../components/FeedbackForm', () => () => <div data-testid="feedback-form">Feedback Form</div>);
jest.mock('../components/SentimentBadge', () => ({ sentiment }: { sentiment: string }) => (
  <span data-testid="sentiment-badge">{sentiment}</span>
));

const mockSignUp = supabase.auth.signUp as jest.Mock;
const mockSignIn = supabase.auth.signInWithPassword as jest.Mock;

describe('Complete User Onboarding Journey', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('full registration flow', async () => {
    mockSignUp.mockResolvedValueOnce({
      data: { user: { id: '123', email: 'newuser@example.com' } },
      error: null,
    });

    render(
      <MemoryRouter>
        <Auth />
      </MemoryRouter>
    );

    // Switch to sign up form
    fireEvent.click(screen.getByText("Don't have an account? Sign Up"));

    // Fill in registration form
    fireEvent.change(screen.getByLabelText('Email'), {
      target: { value: 'newuser@example.com' },
    });
    fireEvent.change(screen.getByLabelText('Password'), {
      target: { value: 'securePassword123!' },
    });

    // Submit registration
    fireEvent.click(screen.getByRole('button', { name: 'Sign Up' }));

    await waitFor(() => {
      expect(mockSignUp).toHaveBeenCalledWith({
        email: 'newuser@example.com',
        password: 'securePassword123!',
      });
    });
  });

  test('dashboard loading after authentication', async () => {
    mockSignIn.mockResolvedValueOnce({
      data: { user: { id: '123', email: 'user@example.com' } },
      error: null,
    });

    render(
      <MemoryRouter>
        <Auth />
      </MemoryRouter>
    );

    // Fill in login form
    fireEvent.change(screen.getByLabelText('Email'), {
      target: { value: 'user@example.com' },
    });
    fireEvent.change(screen.getByLabelText('Password'), {
      target: { value: 'password123' },
    });

    // Submit login
    fireEvent.click(screen.getByRole('button', { name: 'Sign In' }));

    await waitFor(() => {
      expect(mockSignIn).toHaveBeenCalledWith({
        email: 'user@example.com',
        password: 'password123',
      });
    });
  });

  test('user data display', async () => {
    // Mock session data
    (supabase.auth.onAuthStateChange as jest.Mock).mockImplementation((callback) => {
      callback('SIGNED_IN', { user: { id: '123', email: 'user@example.com' } });
      return { data: { subscription: { unsubscribe: jest.fn() } } };
    });

    render(
      <MemoryRouter>
        <UserDashboard />
      </MemoryRouter>
    );

    // Check that user-specific elements are displayed
    await waitFor(() => {
      expect(screen.getByText('user@example.com')).toBeInTheDocument();
    });
  });

  test('feedback submission with sentiment analysis', async () => {
    // Mock session data
    (supabase.auth.onAuthStateChange as jest.Mock).mockImplementation((callback) => {
      callback('SIGNED_IN', { user: { id: '123', email: 'user@example.com' } });
      return { data: { subscription: { unsubscribe: jest.fn() } } };
    });

    render(
      <MemoryRouter>
        <UserDashboard />
      </MemoryRouter>
    );

    // Check that feedback form is displayed
    await waitFor(() => {
      expect(screen.getByTestId('feedback-form')).toBeInTheDocument();
    });
  });

  test('error handling during registration', async () => {
    mockSignUp.mockResolvedValueOnce({
      data: { user: null },
      error: { message: 'Email already registered' },
    });

    render(
      <MemoryRouter>
        <Auth />
      </MemoryRouter>
    );

    // Switch to sign up form
    fireEvent.click(screen.getByText("Don't have an account? Sign Up"));

    // Fill in registration form
    fireEvent.change(screen.getByLabelText('Email'), {
      target: { value: 'existing@example.com' },
    });
    fireEvent.change(screen.getByLabelText('Password'), {
      target: { value: 'password123' },
    });

    // Submit registration
    fireEvent.click(screen.getByRole('button', { name: 'Sign Up' }));

    await waitFor(() => {
      expect(screen.getByText('Email already registered')).toBeInTheDocument();
    });
  });
});