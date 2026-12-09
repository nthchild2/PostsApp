import { fireEvent, render, screen } from '@testing-library/react-native';
import { useState } from 'react';
import { SearchField, type SearchFieldProps } from './SearchField';

/** A field whose text lives in state, the way a screen uses it. */
function ControlledField(props: Omit<SearchFieldProps, 'value'>) {
  const [value, setValue] = useState('');
  return (
    <SearchField
      {...props}
      value={value}
      onChangeText={(text) => {
        setValue(text);
        props.onChangeText?.(text);
      }}
    />
  );
}

describe('SearchField', () => {
  it('is a search box named by its placeholder', async () => {
    await render(<SearchField placeholder="Search posts" />);

    expect(screen.getByRole('searchbox', { name: 'Search posts' })).toBeOnTheScreen();
  });

  it('reports what the user types', async () => {
    const onChangeText = jest.fn();
    await render(<SearchField placeholder="Search posts" onChangeText={onChangeText} />);

    await fireEvent.changeText(screen.getByRole('searchbox', { name: 'Search posts' }), 'lime');

    expect(onChangeText).toHaveBeenLastCalledWith('lime');
  });

  it('shows the clear button only once there is text', async () => {
    await render(<ControlledField placeholder="Search posts" />);
    expect(screen.queryByRole('button', { name: 'Clear search' })).toBeNull();

    await fireEvent.changeText(screen.getByRole('searchbox', { name: 'Search posts' }), 'lime');

    expect(screen.getByRole('button', { name: 'Clear search' })).toBeOnTheScreen();
  });

  it('empties the field when cleared', async () => {
    const onChangeText = jest.fn();
    await render(<ControlledField placeholder="Search posts" onChangeText={onChangeText} />);
    const input = screen.getByRole('searchbox', { name: 'Search posts' });
    await fireEvent.changeText(input, 'lime');

    await fireEvent.press(screen.getByRole('button', { name: 'Clear search' }));

    expect(onChangeText).toHaveBeenLastCalledWith('');
    expect(input).toHaveDisplayValue('');
    expect(screen.queryByRole('button', { name: 'Clear search' })).toBeNull();
  });

  it('clears an uncontrolled field too', async () => {
    const onChangeText = jest.fn();
    await render(<SearchField placeholder="Search posts" defaultValue="lime" onChangeText={onChangeText} />);

    await fireEvent.press(screen.getByRole('button', { name: 'Clear search' }));

    expect(onChangeText).toHaveBeenLastCalledWith('');
    expect(screen.queryByRole('button', { name: 'Clear search' })).toBeNull();
  });

  it('disables the clear button while the field is read-only', async () => {
    await render(<SearchField placeholder="Search posts" value="lime" editable={false} />);

    expect(screen.getByRole('button', { name: 'Clear search' })).toBeDisabled();
  });

  it("uses clearButtonProps' onPress instead of clearing", async () => {
    const onChangeText = jest.fn();
    const onClear = jest.fn();
    await render(
      <SearchField
        placeholder="Search posts"
        value="lime"
        onChangeText={onChangeText}
        clearButtonProps={{ onPress: onClear }}
      />,
    );

    await fireEvent.press(screen.getByRole('button', { name: 'Clear search' }));

    expect(onClear).toHaveBeenCalledTimes(1);
    expect(onChangeText).not.toHaveBeenCalled();
  });

  it("uses a caller's accessibility label over its placeholder", async () => {
    await render(<SearchField placeholder="Search posts" accessibilityLabel="Search favorites" />);

    expect(screen.getByRole('searchbox', { name: 'Search favorites' })).toBeOnTheScreen();
  });
});
