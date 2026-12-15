jest.mock('@react-native-async-storage/async-storage', () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'));
jest.mock('@/lib/supabase', () => ({ supabase: {} }));

import { base64ToBytes, coverPath } from '@/services/coverPhoto';

describe('cover photos', () => {
  it('puts each cover in its trip folder', () => {
    expect(coverPath('trip-1', 123)).toBe('trip-1/cover-123.jpg');
  });

  it('turns base64 into bytes, with or without a data: prefix', () => {
    expect(Array.from(base64ToBytes('aGk='))).toEqual([104, 105]);
    expect(Array.from(base64ToBytes('data:image/jpeg;base64,aGk='))).toEqual([104, 105]);
  });
});
