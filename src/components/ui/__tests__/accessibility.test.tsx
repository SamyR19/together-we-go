import { fireEvent, render, screen } from '@testing-library/react-native';
import { Text } from 'react-native';

import { ThemeProvider } from '@/theme';

import { AppText } from '../AppText';
import { Button } from '../Button';
import { Card } from '../Card';
import { IconButton } from '../IconButton';
import { STATUS_META, StatusBadge } from '../StatusBadge';
import { TextField } from '../TextField';

async function wrap(ui: React.ReactElement) {
  return render(<ThemeProvider scheme="light">{ui}</ThemeProvider>);
}

describe('Button', () => {
  it('is announced as a button with its label', async () => {
    const onPress = jest.fn();
    await wrap(<Button label="Create trip" onPress={onPress} />);
    await fireEvent.press(screen.getByRole('button', { name: 'Create trip' }));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('is at least 48 points tall', async () => {
    await wrap(<Button label="Go" onPress={() => {}} />);
    const button = screen.getByRole('button', { name: 'Go' });
    const flat = [button.props.style].flat(Infinity).reduce((a, s) => ({ ...a, ...s }), {});
    expect(flat.minHeight).toBeGreaterThanOrEqual(48);
  });

  it('tells the screen reader when it is busy, and blocks taps', async () => {
    const onPress = jest.fn();
    await wrap(<Button label="Save" loading onPress={onPress} />);
    const button = screen.getByRole('button', { name: 'Save' });
    expect(button.props.accessibilityState).toMatchObject({ busy: true, disabled: true });
    await fireEvent.press(button);
    expect(onPress).not.toHaveBeenCalled();
  });
});

describe('IconButton', () => {
  it('uses the required label as its name', async () => {
    await wrap(<IconButton accessibilityLabel="Close" icon={<Text>x</Text>} />);
    expect(screen.getByRole('button', { name: 'Close' })).toBeTruthy();
  });
});

describe('StatusBadge', () => {
  it.each(Object.keys(STATUS_META))('"%s" shows a word, not just a color', async (status) => {
    await wrap(<StatusBadge status={status as keyof typeof STATUS_META} />);
    const word = STATUS_META[status as keyof typeof STATUS_META].label;
    expect(screen.getByLabelText(`Status: ${word}`)).toBeTruthy();
  });
});

describe('TextField', () => {
  it('keeps the label visible and reads the error as a hint', async () => {
    await wrap(<TextField label="Join code" errorText="That code didn't match any trip." />);
    expect(screen.getByText('Join code')).toBeTruthy();
    expect(screen.getByText("That code didn't match any trip.")).toBeTruthy();
    const input = screen.getByLabelText('Join code', { exact: true });
    expect(input.props.accessibilityHint).toBe("That code didn't match any trip.");
  });
});

describe('AppText', () => {
  it('marks titles as headers for screen reader navigation', async () => {
    await wrap(<AppText variant="title">Trip plan</AppText>);
    expect(screen.getByRole('header', { name: 'Trip plan' })).toBeTruthy();
  });
});

describe('Card', () => {
  it('becomes one button with one clear label when tappable', async () => {
    const onPress = jest.fn();
    await wrap(
      <Card onPress={onPress} accessibilityLabel="Kayak tour, confirmed">
        <AppText>Kayak tour</AppText>
      </Card>,
    );
    await fireEvent.press(screen.getByRole('button', { name: 'Kayak tour, confirmed' }));
    expect(onPress).toHaveBeenCalled();
  });
});
