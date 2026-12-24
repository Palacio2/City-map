import { beforeEach, expect, it, vi } from 'vitest';
import { rememberAnswer, savedAnswer } from './savedAnswer';

const isNumbers = (value: unknown): value is number[] => Array.isArray(value) && value.every(item => typeof item === 'number');

beforeEach(() => localStorage.clear());

it('gives the last answer on the next visit', async () => {
  expect(savedAnswer('list', isNumbers)).toBeUndefined();
  await expect(rememberAnswer('list', async () => [1, 2])()).resolves.toEqual([1, 2]);
  expect(savedAnswer('list', isNumbers)).toEqual([1, 2]);
});

it('ignores an answer of another shape or a broken one', async () => {
  await rememberAnswer('list', async () => ['a'])();
  expect(savedAnswer('list', isNumbers)).toBeUndefined();
  localStorage.setItem('city-map:answer:list', '{');
  expect(savedAnswer('list', isNumbers)).toBeUndefined();
});

it('keeps the earlier answer when loading fails, and works without storage', async () => {
  await rememberAnswer('list', async () => [1])();
  await expect(rememberAnswer('list', async () => { throw new Error('offline'); })()).rejects.toThrow('offline');
  expect(savedAnswer('list', isNumbers)).toEqual([1]);

  const setItem = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('full'); });
  await expect(rememberAnswer('list', async () => [3])()).resolves.toEqual([3]);
  setItem.mockRestore();
});
