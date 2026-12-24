import { expect, it } from 'vitest';
import { cleanPersonName, PERSON_NAME } from './personName';

it.each(['Олена', 'Łukasz Żak', 'O’Neil', "Мар'яна Коваль-Дуб", 'J. Smith'])('accepts %s unchanged', name => {
  expect(PERSON_NAME.test(name)).toBe(true);
  expect(cleanPersonName(name)).toBe(name);
});
it('rejects markup, digits and names without letters', () => {
  for (const name of ['<b>', 'Ann1', '---', '']) expect(PERSON_NAME.test(name)).toBe(false);
  expect(cleanPersonName(' <Ann>  7 Lee')).toBe('Ann Lee');
});
