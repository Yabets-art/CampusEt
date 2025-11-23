import React from 'react';
import { render, waitFor } from '@testing-library/react-native';
import MapScreen from '../app/map';
import { getCampuses } from '../services/apiService';

jest.mock('../services/apiService');

describe('MapScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders loading state initially', () => {
    const { getByText } = render(<MapScreen />);
    expect(getByText('Loading map...')).toBeTruthy();
  });

  it('fetches and displays campuses', async () => {
    (getCampuses as jest.Mock).mockResolvedValue([
      {
        id: '1',
        name: 'Test Campus',
        location: 'Test City',
        latitude: 10,
        longitude: 20,
        student_count: 1000,
        faculties: 5,
        description: 'Nice campus',
      },
    ]);

    const { getByText, queryByText } = render(<MapScreen />);

    await waitFor(() => {
      expect(queryByText('Loading map...')).toBeNull();
      expect(getByText('Campus Map')).toBeTruthy();
      expect(getByText('Test Campus')).toBeTruthy();
    });
  });
});
