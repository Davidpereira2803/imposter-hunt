import React from 'react';
import { Alert } from 'react-native';
import { render, fireEvent } from '@testing-library/react-native';
import * as Haptics from 'expo-haptics';
import Setup from '../../app/setup';
import { useGameStore } from '../../src/store/gameStore';

jest.mock('../../src/lib/useTranslation', () => ({
  useTranslation: () => ({ t: (_key, fallback) => fallback }),
}));
jest.mock('../../src/constants/icons', () => ({
  Icon: () => null,
  icons: {
    jester: { name: 'emoticon-devil', size: 20 },
    sheriff: { name: 'shield-star', size: 20 },
  },
}));

beforeEach(() => {
  Haptics.impactAsync.mockResolvedValue(undefined);
  Haptics.selectionAsync.mockResolvedValue(undefined);
  Haptics.notificationAsync.mockResolvedValue(undefined);
  useGameStore.setState({
    players: ['Alice', 'Bob', 'Casey'],
    playerAvatars: {},
    topicKey: 'Food',
    secretWord: '',
    imposterIndex: null,
    roles: [],
    customTopics: [],
    enableJester: false,
    enableSheriff: false,
  });
});

test('keeps special-role switches visible but unavailable until four players are listed', () => {
  const ui = render(<Setup />);
  const jester = ui.getByLabelText('Jester');
  const sheriff = ui.getByLabelText('Sheriff');

  expect(ui.getByText('Special Roles')).toBeTruthy();
  expect(ui.getByText('Need 4+ players for special roles')).toBeTruthy();
  expect(jester.props.disabled).toBe(true);
  expect(sheriff.props.disabled).toBe(true);

  fireEvent.changeText(ui.getByPlaceholderText('Player name'), 'Drew');
  fireEvent.press(ui.getByText('Add'));

  expect(ui.getByLabelText('Jester').props.disabled).toBe(false);
  expect(ui.getByLabelText('Sheriff').props.disabled).toBe(false);
});

test('updates the selected special-role settings used by the match setup', () => {
  useGameStore.setState({ players: ['Alice', 'Bob', 'Casey', 'Drew'] });
  const ui = render(<Setup />);

  fireEvent(ui.getByLabelText('Jester'), 'valueChange', true);
  fireEvent(ui.getByLabelText('Sheriff'), 'valueChange', true);

  expect(useGameStore.getState().enableJester).toBe(true);
  expect(useGameStore.getState().enableSheriff).toBe(true);
});

test('chooses a player avatar from setup and remembers it when the picker is reopened', () => {
  const ui = render(<Setup />);
  fireEvent.press(ui.getByLabelText('Alice: Choose an avatar'));
  fireEvent.press(ui.getByRole('radio', { name: 'Melusina' }));
  fireEvent.press(ui.getByText('Use avatar'));
  expect(useGameStore.getState().playerAvatars.Alice).toBe('melusina');
  fireEvent.press(ui.getByLabelText('Alice: Choose an avatar'));
  expect(ui.getByRole('radio', { name: 'Melusina' }).props.accessibilityState.checked).toBe(true);
});

test('prevents visually identical Unicode names from sharing an avatar and scoring identity', () => {
  useGameStore.setState({ players: ['José', 'Alice', 'Bob'] });
  const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  const ui = render(<Setup />);
  fireEvent.changeText(ui.getByPlaceholderText('Player name'), 'Jose\u0301');
  fireEvent.press(ui.getByText('Add'));
  expect(useGameStore.getState().players).toHaveLength(3);
  expect(alert).toHaveBeenCalled();
  alert.mockRestore();
});
