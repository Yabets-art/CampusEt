import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import AuthScreen from '../app/auth';
import { supabase } from '../services/apiService';

jest.mock('../services/apiService');

describe('AuthScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders sign in form correctly', () => {
    const { getByPlaceholderText, getByText } = render(<AuthScreen />);
    expect(getByPlaceholderText('Enter your email')).toBeTruthy();
    expect(getByPlaceholderText('Enter your password')).toBeTruthy();
    expect(getByText('Sign In')).toBeTruthy();
  });

  it('validates empty inputs on submit', async () => {
    const { getByText } = render(<AuthScreen />);
    fireEvent.press(getByText('Sign In'));

    await waitFor(() => {
      expect(getByText('Error')).toBeTruthy();
    });
  });

  it('calls supabase signInWithPassword on sign in', async () => {
    (supabase.auth.signInWithPassword as jest.Mock).mockResolvedValue({ error: null });

    const { getByPlaceholderText, getByText } = render(<AuthScreen />);
    fireEvent.changeText(getByPlaceholderText('Enter your email'), 'test@example.com');
    fireEvent.changeText(getByPlaceholderText('Enter your password'), 'password123');
    fireEvent.press(getByText('Sign In'));

    await waitFor(() => {
      expect(supabase.auth.signInWithPassword).toHaveBeenCalledWith({
        email: 'test@example.com',
        password: 'password123',
      });
    });
  });

  it('toggles to sign up and calls supabase signUp', async () => {
    (supabase.auth.signUp as jest.Mock).mockResolvedValue({ error: null });

    const { getByText, getByPlaceholderText } = render(<AuthScreen />);
    fireEvent.press(getByText("Don't have an account? Sign Up"));

    fireEvent.changeText(getByPlaceholderText('Enter your email'), 'new@example.com');
    fireEvent.changeText(getByPlaceholderText('Enter your password'), 'password123');
    fireEvent.press(getByText('Sign Up'));

    await waitFor(() => {
      expect(supabase.auth.signUp).toHaveBeenCalledWith({
        email: 'new@example.com',
        password: 'password123',
      });
    });
  });
});
