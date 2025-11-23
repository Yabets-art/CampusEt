/// <reference types="jest" />

import '@testing-library/jest-native/extend-expect';

// Mock react-native-gesture-handler, linked with react-navigation
jest.mock('react-native-gesture-handler', () => {});

// Mock react-native-reanimated for jest environment
jest.mock('react-native-reanimated', () =>
  require('react-native-reanimated/mock')
);

// Silence the warning: Animated: `useNativeDriver` is not supported
jest.mock('react-native/Libraries/Animated/NativeAnimatedHelper');

// Mock supabase client (basic)
jest.mock('../services/apiService', () => {
  const originalModule = jest.requireActual('../services/apiService');
  return {
    __esModule: true,
    ...originalModule,
    supabase: {
      auth: {
        signInWithPassword: jest.fn(),
        signUp: jest.fn(),
        getUser: jest.fn(),
        onAuthStateChange: jest.fn(() => ({ unsubscribe: jest.fn() })),
      },
      from: jest.fn(() => ({
        select: jest.fn(() => ({ data: [], error: null })),
        update: jest.fn(() => ({ data: {}, error: null })),
        eq: jest.fn(() => ({ select: jest.fn(() => ({ data: {}, error: null })) })),
      })),
      channel: jest.fn(() => ({
        on: jest.fn(() => ({ subscribe: jest.fn() })),
      })),
      removeChannel: jest.fn(),
    },
    getCurrentUser: jest.fn(),
    updateStudentProfile: jest.fn(),
    getCampuses: jest.fn(),
  };
});
