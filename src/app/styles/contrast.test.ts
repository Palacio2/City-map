import { expect, it } from 'vitest';
import css from './index.css?raw';

const [light, dark] = css.split("[data-theme='dark'] {").map(block => Object.fromEntries(
  [...block.split('\n}')[0].matchAll(/--([\w-]+):\s*(#[0-9a-f]{6});/gi)].map(([, name, color]) => [name, color]),
));
const channels = (color: string) => [1, 3, 5].map(start => parseInt(color.slice(start, start + 2), 16));
const luminance = (rgb: number[]) => rgb
  .map(value => value / 255)
  .map(value => value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4)
  .reduce((sum, value, index) => sum + value * [0.2126, 0.7152, 0.0722][index], 0);
const contrast = (text: number[], background: number[]) => {
  const [low, high] = [luminance(text), luminance(background)].sort((a, b) => a - b);
  return (high + 0.05) / (low + 0.05);
};
/** A tint such as bg-accent/10 over a surface. */
const tint = (color: number[], base: number[]) => color.map((value, index) => value * 0.1 + base[index] * 0.9);

it.each([['light', light], ['dark', { ...light, ...dark }]])('text is readable in the %s theme', (_name, tokens) => {
  const color = (name: string) => channels(tokens[name]);
  const tooPale: string[] = [];
  const check = (name: string, text: number[], background: number[]) => {
    const ratio = contrast(text, background);
    if (ratio < 4.5) tooPale.push(`${name} ${ratio.toFixed(2)}`);
  };
  for (const surface of ['bg-surface', 'bg-body']) {
    for (const text of ['text-main', 'text-secondary', 'accent-color', 'success', 'warning', 'danger']) check(`${text} on ${surface}`, color(text), color(surface));
    for (const text of ['accent-color', 'success', 'warning', 'danger']) check(`${text} on its tint over ${surface}`, color(text), tint(color(text), color(surface)));
  }
  for (const background of ['accent-color', 'accent-hover', 'primary', 'success', 'warning', 'danger']) check(`on-accent on ${background}`, color('on-accent'), color(background));
  expect(tooPale).toEqual([]);
});
