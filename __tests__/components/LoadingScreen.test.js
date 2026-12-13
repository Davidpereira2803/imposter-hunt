import React from 'react';
import { render, act } from '@testing-library/react-native';
import LoadingScreen, { INTRO_DURATION, EXIT_DURATION } from '../../src/components/LoadingScreen';

let mockReducedMotion = false;
jest.mock('react-native-reanimated', () => {
  const actual = jest.requireActual('react-native-reanimated');
  return { ...actual, __esModule: true, default: actual.default, useReducedMotion: () => mockReducedMotion };
});
jest.mock('../../src/lib/useTranslation', () => ({ useTranslation: () => ({ t: (_, fallback) => fallback }) }));
beforeEach(() => { jest.useFakeTimers(); mockReducedMotion = false; });
afterEach(() => { jest.clearAllTimers(); jest.useRealTimers(); });

test('keeps a fast launch visible for the intro then completes once', () => {
  const done = jest.fn();
  const ui = render(<LoadingScreen ready onFinished={done} />);
  expect(ui.getByText('The Munkeler')).toBeTruthy();
  expect(ui.queryByText('Loading…')).toBeNull();
  act(() => jest.advanceTimersByTime(INTRO_DURATION - 1));
  expect(done).not.toHaveBeenCalled();
  act(() => jest.advanceTimersByTime(1));
  act(() => jest.advanceTimersByTime(EXIT_DURATION));
  expect(done).toHaveBeenCalledTimes(1);
  ui.rerender(<LoadingScreen ready onFinished={done} />);
  act(() => jest.advanceTimersByTime(5000));
  expect(done).toHaveBeenCalledTimes(1);
});

test('waits for readiness and shows loading only after the intro', () => {
  const done = jest.fn();
  const ui = render(<LoadingScreen ready={false} onFinished={done} />);
  act(() => jest.advanceTimersByTime(INTRO_DURATION));
  expect(ui.getByText('Loading…')).toBeTruthy();
  expect(done).not.toHaveBeenCalled();
  ui.rerender(<LoadingScreen ready onFinished={done} />);
  expect(ui.queryByText('Loading…')).toBeNull();
  act(() => jest.advanceTimersByTime(EXIT_DURATION));
  expect(done).toHaveBeenCalledTimes(1);
});

test('reduced motion skips the intro delay and transition', () => {
  mockReducedMotion = true;
  const done = jest.fn();
  render(<LoadingScreen ready onFinished={done} />);
  expect(done).toHaveBeenCalledTimes(1);
});

test('reduced motion still waits for the app to be ready', () => {
  mockReducedMotion = true;
  const done = jest.fn();
  const ui = render(<LoadingScreen ready={false} onFinished={done} />);
  expect(ui.getByText('Loading…')).toBeTruthy();
  act(() => jest.advanceTimersByTime(5000));
  expect(done).not.toHaveBeenCalled();
  ui.rerender(<LoadingScreen ready onFinished={done} />);
  expect(done).toHaveBeenCalledTimes(1);
});

test('cancels the completion callback when unmounted during the fade', () => {
  const done = jest.fn();
  const ui = render(<LoadingScreen ready onFinished={done} />);
  act(() => jest.advanceTimersByTime(INTRO_DURATION));
  ui.unmount();
  act(() => jest.advanceTimersByTime(EXIT_DURATION));
  expect(done).not.toHaveBeenCalled();
});
