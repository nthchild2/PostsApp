import { useRef, useState, type ComponentPropsWithRef, type ComponentRef } from 'react';
import { TextInput, View, type TextInputBlurEvent, type TextInputFocusEvent } from 'react-native';
import { Icon, type IconProps } from '@/components/Icon';
import { IconButton, type IconButtonProps } from '@/components/IconButton';
import { makeStyles, useTheme } from '@/theme';

type OwnProps = {
  /** Props for the frame around the input: margins, width, a testID. Its `style` merges last. */
  containerProps?: ComponentPropsWithRef<typeof View>;
  /** Props for the search icon on the left. */
  iconProps?: Partial<IconProps>;
  /**
   * Props for the clear (×) button. Its `onPress` replaces the default, which empties the field and
   * calls `onChangeText('')` (not `onChange`). It's disabled while the field is read-only.
   */
  clearButtonProps?: Partial<IconButtonProps>;
};

/** Everything TextInput accepts: the input is the primary element, so `ref`, `style` and the rest go to it. */
export type SearchFieldProps = OwnProps & ComponentPropsWithRef<typeof TextInput>;

/**
 * A search box: Brutal-Glass's input with a search icon and a clear (×) button
 * that shows once there's text. Works controlled (`value` + `onChangeText`) or
 * not. Filtering is the caller's job. Any prop a caller passes overrides a default.
 *
 * To clear the field from code (through `ref` or a custom × handler), control it with `value`:
 * the input's own `clear()` fires no change event, so an uncontrolled field keeps showing the ×.
 */
export function SearchField({ containerProps, iconProps, clearButtonProps, ref, ...rest }: SearchFieldProps) {
  const styles = useStyles();
  const theme = useTheme();
  const inputRef = useRef<ComponentRef<typeof TextInput>>(null);
  const [focused, setFocused] = useState(false);
  // The field's text when the caller doesn't control it; a controlled field reads `value` instead.
  const [ownText, setOwnText] = useState(rest.defaultValue ?? '');
  const text = rest.value ?? ownText;

  const label = rest.placeholder ?? 'Search';
  // aria-* and role outrank the accessibility* spellings, so each default applies only when the caller passed neither.
  const defaultRole = rest.role === undefined && rest.accessibilityRole === undefined;
  const defaultLabel = rest['aria-label'] === undefined && rest.accessibilityLabel === undefined;

  // The caller's ref and ours both get the input. React 19 calls the returned cleanup on unmount
  // instead of calling the ref with null, so the cleanup resets both.
  function setInput(node: ComponentRef<typeof TextInput> | null) {
    inputRef.current = node;
    const cleanup = typeof ref === 'function' ? ref(node) : undefined;
    if (ref && typeof ref !== 'function') ref.current = node;
    return () => {
      inputRef.current = null;
      if (typeof ref === 'function') {
        if (cleanup) cleanup();
        else ref(null);
      } else if (ref) ref.current = null;
    };
  }

  function handleChangeText(next: string) {
    setOwnText(next);
    rest.onChangeText?.(next);
  }

  function handleFocus(event: TextInputFocusEvent) {
    setFocused(true);
    rest.onFocus?.(event);
  }

  function handleBlur(event: TextInputBlurEvent) {
    setFocused(false);
    rest.onBlur?.(event);
  }

  function handleClear() {
    // A controlled field empties when the caller updates `value`; clear() covers the uncontrolled one.
    if (rest.value === undefined) inputRef.current?.clear();
    handleChangeText('');
    inputRef.current?.focus();
  }

  return (
    <View {...containerProps} style={[styles.frame, focused && styles.focused, containerProps?.style]}>
      <Icon name="search" size="sm" color="fgMuted" {...iconProps} />
      <TextInput
        placeholder="Search"
        placeholderTextColor={theme.color.fgSubtle}
        returnKeyType="search"
        autoCorrect={false}
        autoCapitalize="none"
        clearButtonMode="never"
        underlineColorAndroid="transparent"
        {...(defaultRole ? { role: 'searchbox', accessibilityRole: 'search' } : {})}
        {...(defaultLabel ? { 'aria-label': label, accessibilityLabel: label } : {})}
        {...rest}
        ref={setInput}
        onChangeText={handleChangeText}
        onFocus={handleFocus}
        onBlur={handleBlur}
        style={[styles.input, rest.style]}
      />
      {text.length > 0 ? (
        <IconButton
          icon="clear"
          label="Clear search"
          size="sm"
          color="fgMuted"
          onPress={handleClear}
          disabled={rest.editable === false || rest.readOnly === true}
          {...clearButtonProps}
        />
      ) : null}
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  frame: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space['2'],
    minHeight: t.space['12'],
    paddingHorizontal: t.space['4'],
    backgroundColor: t.color.surfaceSunken,
    borderWidth: 1,
    borderColor: t.color.borderStrong,
    borderRadius: t.radius.control,
  },
  focused: {
    borderColor: t.color.primary,
    boxShadow: t.elevation.focus.boxShadow,
  },
  input: {
    flex: 1,
    alignSelf: 'stretch',
    paddingVertical: 0,
    paddingHorizontal: 0,
    fontFamily: t.type.body.fontFamily,
    fontSize: t.type.body.fontSize,
    letterSpacing: t.type.body.letterSpacing,
    color: t.color.fg,
  },
}));
