import React from 'react';
import { render, waitFor, fireEvent } from '@testing-library/react-native';
import HomeScreen from '../app/(tabs)/index';
import { supabase, getPosts, createPost } from '../services/apiService';

jest.mock('../services/apiService');

describe('HomeScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders loading state initially', () => {
    const { getByText } = render(<HomeScreen />);
    expect(getByText('Loading posts...')).toBeTruthy();
  });

  it('fetches and displays posts', async () => {
    (getPosts as jest.Mock).mockResolvedValue([
      {
        id: '1',
        content: 'Test post content',
        created_at: new Date().toISOString(),
        students: {
          first_name: 'John',
          last_name: 'Doe',
          department: 'Engineering',
          year: 2,
        },
      },
    ]);

    const { getByText, queryByText } = render(<HomeScreen />);

    await waitFor(() => {
      expect(queryByText('Loading posts...')).toBeNull();
      expect(getByText('Test post content')).toBeTruthy();
    });
  });

  it('handles post creation', async () => {
    (getPosts as jest.Mock).mockResolvedValue([]);
    (createPost as jest.Mock).mockResolvedValue({});

    const { getByText, getByPlaceholderText } = render(<HomeScreen />);

    fireEvent.press(getByText('Create Post'));

    fireEvent.changeText(getByPlaceholderText("What's on your mind?"), 'New post content');

    fireEvent.press(getByText('Post'));

    await waitFor(() => {
      expect(createPost).toHaveBeenCalledWith('', 'New post content');
      expect(getByText('Create Post')).toBeTruthy();
    });
  });
});
