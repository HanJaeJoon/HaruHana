import { formatTimeInput } from '../timeInput';

describe('formatTimeInput', () => {
  it.each([
    ['', ''],
    ['7', '7'],
    ['07', '07'],
    ['073', '07:3'],
    ['0730', '07:30'],
    ['07:30', '07:30'],
    ['07:', '07'],
    ['07305', '07:30'],
    ['ab1c2', '12'],
  ])('%j -> %j', (raw, expected) => {
    expect(formatTimeInput(raw)).toBe(expected);
  });
});
