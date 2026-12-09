import { render, screen } from '@testing-library/react-native';
import type { Theme } from '@/theme';
import { Text } from './Text';

const variants: (keyof Theme['type'])[] = ['caption', 'bodySmall', 'body', 'title', 'headline', 'label'];

describe('Text', () => {
  it('shows its text', async () => {
    await render(<Text>Comments</Text>);

    expect(screen.getByText('Comments')).toBeOnTheScreen();
  });

  it.each(variants)('renders the %s variant', async (variant) => {
    await render(<Text variant={variant}>Comments</Text>);

    expect(screen.getByText('Comments')).toBeOnTheScreen();
  });

  it('renders in the mono font', async () => {
    await render(<Text mono>POST #1</Text>);

    expect(screen.getByText('POST #1')).toBeOnTheScreen();
  });

  it('keeps nested text inside its parent', async () => {
    await render(
      <Text testID="outer">
        Read <Text variant="label">this</Text> first
      </Text>,
    );

    expect(screen.getByTestId('outer')).toHaveTextContent('Read this first');
  });

  it("passes the caller's props through", async () => {
    await render(
      <Text role="heading" numberOfLines={1}>
        Comments
      </Text>,
    );

    expect(screen.getByRole('heading', { name: 'Comments' })).toHaveProp('numberOfLines', 1);
  });
});
