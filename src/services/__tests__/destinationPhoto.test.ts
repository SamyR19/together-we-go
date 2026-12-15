jest.mock('@react-native-async-storage/async-storage', () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'));
jest.mock('@/lib/supabase', () => ({ supabase: {} }));

import { photoQuery, plainText } from '../destinationPhoto';

describe('destination photo search', () => {
  it('cleans up what people type', () => {
    expect(photoQuery('Chicago, IL')).toBe('Chicago');
    expect(photoQuery('NYC')).toBe('New York City');
    expect(photoQuery('  paris   france ')).toBe('paris france');
  });

  it('turns credit HTML into short plain text', () => {
    expect(plainText('<a href="x">Jane &amp; Co</a>')).toBe('Jane & Co');
    expect(plainText(undefined)).toBeUndefined();
  });
});
