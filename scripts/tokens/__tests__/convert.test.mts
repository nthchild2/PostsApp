import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  convertToken,
  toColor,
  toMotion,
  toMs,
  toNumber,
  toShadow,
  toTextStyle,
} from '../convert.mts';

const px = (value: number) => ({ value, unit: 'px' });

test('toNumber turns px dimensions into plain numbers', () => {
  assert.equal(toNumber(px(16)), 16);
  assert.equal(toNumber('16px'), 16);
});

test('toNumber rejects units React Native has no equivalent for', () => {
  assert.throws(() => toNumber({ value: 1, unit: 'rem' }), /rem/);
});

test('toMs turns durations into milliseconds', () => {
  assert.equal(toMs({ value: 120, unit: 'ms' }), 120);
  assert.equal(toMs({ value: 0.2, unit: 's' }), 200);
});

test('toColor normalises hex strings to lowercase', () => {
  assert.equal(toColor('#FFFFFF'), '#ffffff');
});

test('toColor rejects colour strings React Native may not render', () => {
  assert.throws(() => toColor('oklch(0.7 0.1 200)'), /oklch/);
  assert.throws(() => toColor('red'), /red/);
  assert.equal(toColor('#ABC'), '#abc');
  assert.equal(toColor('#00000099'), '#00000099');
});

test('toColor turns srgb objects into hex, with alpha when below 1', () => {
  assert.equal(toColor({ colorSpace: 'srgb', components: [0, 0, 0], alpha: 0.6 }), '#00000099');
  assert.equal(toColor({ colorSpace: 'srgb', components: [1, 1, 1], hex: '#ffffff' }), '#ffffff');
});

test('toColor rejects colour spaces other than srgb', () => {
  assert.throws(() => toColor({ colorSpace: 'oklch', components: [0.5, 0.1, 200] }), /oklch/);
});

test('toTextStyle keeps the first family, drops weight and turns line height into points', () => {
  assert.deepEqual(
    toTextStyle({
      fontFamily: ['Inter_400Regular', 'system-ui'],
      fontSize: px(16),
      fontWeight: 400,
      lineHeight: 1.5,
      letterSpacing: px(0.16),
    }),
    { fontFamily: 'Inter_400Regular', fontSize: 16, lineHeight: 24, letterSpacing: 0.16 },
  );
});

test('toShadow writes a boxShadow string', () => {
  assert.equal(
    toShadow({ color: '#000000', offsetX: px(3), offsetY: px(3), blur: px(0), spread: px(0) }),
    '3px 3px 0px 0px #000000',
  );
});

test('toMotion keeps duration and easing', () => {
  assert.deepEqual(
    toMotion({
      duration: { value: 120, unit: 'ms' },
      delay: { value: 0, unit: 'ms' },
      timingFunction: [0, 0, 0.58, 1],
    }),
    { duration: 120, easing: [0, 0, 0.58, 1] },
  );
});

test('convertToken dispatches on $type', () => {
  assert.equal(convertToken({ $type: 'color', $value: '#ABCDEF' }), '#abcdef');
  assert.equal(convertToken({ $type: 'dimension', $value: px(8) }), 8);
  assert.equal(convertToken({ $type: 'duration', $value: { value: 220, unit: 'ms' } }), 220);
  assert.equal(convertToken({ $type: 'fontFamily', $value: ['Inter_400Regular', 'sans-serif'] }), 'Inter_400Regular');
  assert.equal(convertToken({ $type: 'fontFamily', $value: 'JetBrainsMono_500Medium' }), 'JetBrainsMono_500Medium');
});

test('convertToken turns a shadow into a style fragment with boxShadow', () => {
  assert.deepEqual(
    convertToken({ $type: 'shadow', $value: { color: '#000000', offsetX: px(3), offsetY: px(3), blur: px(0), spread: px(0) } }),
    { boxShadow: '3px 3px 0px 0px #000000' },
  );
});

test('convertToken rejects unknown types by name', () => {
  assert.throws(() => convertToken({ $type: 'gradient', $value: [] }), /gradient/);
});
