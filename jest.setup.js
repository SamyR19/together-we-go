/* global jest */
// Test setup: swap native-only modules for simple fakes.
// Tests run in Node on a computer, not on a phone, so anything that
// needs the phone's hardware or animation engine is faked here.

jest.mock('expo-haptics', () => ({
  impactAsync: jest.fn(),
  selectionAsync: jest.fn(),
  notificationAsync: jest.fn(),
  ImpactFeedbackStyle: { Light: 'light', Medium: 'medium', Heavy: 'heavy' },
}));

// A tiny fake of the parts of Reanimated we use. Add to it when a new
// component uses another Reanimated feature. (Reanimated 4's own mock
// still loads native code, so it doesn't work in Jest yet.)
jest.mock('react-native-reanimated', () => {
  const passthrough = (Component) => Component;
  return {
    __esModule: true,
    default: { createAnimatedComponent: passthrough },
    createAnimatedComponent: passthrough,
    useSharedValue: (initial) => {
      const sv = { value: initial, get: () => sv.value, set: (v) => { sv.value = v; } };
      return sv;
    },
    useAnimatedStyle: () => ({}),
    withSpring: (value) => value,
    withTiming: (value) => value,
    useReducedMotion: () => false,
  };
});
