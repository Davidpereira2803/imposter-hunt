import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Tutorial from '../../app/tutorial';
import en from '../../src/locales/en.json';

const mockReplace = jest.fn();
jest.mock('expo-router', () => ({ useRouter: () => ({ replace: mockReplace }) }));
jest.mock('../../src/lib/useTranslation', () => ({ useTranslation: () => ({
  t: (key, fallback) => key.split('.').reduce((value, part) => value?.[part], require('../../src/locales/en.json')) ?? fallback,
}) }));
jest.mock('../../src/constants/icons', () => ({ Icon: () => null, icons: { gameLogo: {}, tip: {} } }));
jest.mock('../../src/components/ui/Screen', () => {
  const { View } = require('react-native');
  return ({ children }) => <View>{children}</View>;
});
beforeEach(() => jest.clearAllMocks());

async function next(ui) {
  const before = ui.getByText('Next');
  fireEvent.press(before);
  await waitFor(() => expect(ui.getByText('Back')).toBeTruthy());
}

test('explains cosmetic choices and exposes only the active slide to accessibility', async () => {
  const ui = render(<Tutorial />);
  expect(ui.queryByText(en.tutorial.avatarHelp)).toBeNull();
  await next(ui);
  expect(ui.getByText(en.tutorial.avatarHelp)).toBeTruthy();
  expect(ui.getByText(en.avatars.cosmetic)).toBeTruthy();
  expect(ui.getByText(en.avatars.names.melusina)).toBeTruthy();
  expect(ui.queryByText(en.tutorial.step1.title)).toBeNull();
});

test('supports next, back, swipe and finishing with illustrated win conditions', async () => {
  const ui = render(<Tutorial />);
  await next(ui);
  fireEvent.press(ui.getByText('Back'));
  await waitFor(() => expect(ui.getByText('1 / 8')).toBeTruthy());
  const slides = ui.getByTestId('tutorial-slides');
  fireEvent(slides, 'layout', { nativeEvent: { layout: { width: 360 } } });
  fireEvent(slides, 'momentumScrollEnd', { nativeEvent: { contentOffset: { x: 360 * 7 } } });
  expect(ui.getByText(en.tutorial.wins.civilian)).toBeTruthy();
  expect(ui.getByText(en.tutorial.wins.imposter)).toBeTruthy();
  expect(ui.getByText('8 / 8')).toBeTruthy();
  fireEvent.press(ui.getByText('Get Started'));
  await waitFor(() => expect(mockReplace).toHaveBeenCalledWith('/'));
  expect(AsyncStorage.setItem).toHaveBeenCalledWith('imposter-hunt-tutorial-seen', 'true');
});

test.each(['en', 'fr', 'de', 'lu', 'pt', 'es', 'it'])('includes avatar help and all win conditions in %s', (locale) => {
  const { tutorial } = require(`../../src/locales/${locale}.json`);
  expect(tutorial.avatarHelp.length).toBeGreaterThan(20);
  for (const role of ['civilian', 'imposter', 'jester', 'sheriff']) expect(tutorial.wins[role].length).toBeGreaterThan(20);
});
