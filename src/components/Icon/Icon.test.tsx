import { render, screen } from '@testing-library/react-native';
import { glyphs, type IconName } from './glyphs';
import { Icon } from './Icon';

describe('Icon', () => {
  it.each(Object.keys(glyphs) as IconName[])('renders the %s icon', async (name) => {
    await render(<Icon name={name} testID="icon" />);

    expect(screen.getByTestId('icon', { includeHiddenElements: true })).toBeOnTheScreen();
  });

  it.each(['sm', 'md'] as const)('renders at size %s', async (size) => {
    await render(<Icon name="favorite" size={size} testID="icon" />);

    expect(screen.getByTestId('icon', { includeHiddenElements: true })).toBeOnTheScreen();
  });

  it('is hidden from screen readers by default', async () => {
    await render(<Icon name="favorite" testID="icon" />);

    expect(screen.queryByTestId('icon')).toBeNull();
  });

  it('can be shown to screen readers by the caller', async () => {
    await render(<Icon name="favorite" testID="icon" accessibilityElementsHidden={false} />);

    expect(screen.getByTestId('icon')).toBeOnTheScreen();
  });
});
