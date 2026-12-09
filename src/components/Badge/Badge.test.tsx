import { render, screen } from '@testing-library/react-native';
import { Badge } from './Badge';

describe('Badge', () => {
  it('shows its label', async () => {
    await render(<Badge label="12" />);

    expect(screen.getByText('12', { includeHiddenElements: true })).toBeOnTheScreen();
  });

  it('is hidden from screen readers by default', async () => {
    await render(<Badge label="12" />);

    expect(screen.queryByText('12')).toBeNull();
  });

  it('can be shown to screen readers by the caller', async () => {
    await render(<Badge label="12" accessibilityElementsHidden={false} importantForAccessibility="auto" />);

    expect(screen.getByText('12')).toBeOnTheScreen();
  });

  it('passes labelProps to the label', async () => {
    await render(<Badge label="12" labelProps={{ testID: 'badge-label' }} />);

    expect(screen.getByTestId('badge-label', { includeHiddenElements: true })).toHaveTextContent('12');
  });
});
