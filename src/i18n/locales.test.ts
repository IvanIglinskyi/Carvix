import { en } from './locales/en';
import { ru } from './locales/ru';
import { uk } from './locales/uk';

type Tree = { [key: string]: string | Tree };

function flatten(tree: Tree, prefix = ''): string[] {
  return Object.entries(tree).flatMap(([key, value]) => {
    const path = prefix ? `${prefix}.${key}` : key;
    return typeof value === 'string' ? [path] : flatten(value, path);
  });
}

describe('localization resources', () => {
  const ruKeys = flatten(ru).sort();

  it('has no empty translation values', () => {
    for (const [name, locale] of [
      ['ru', ru],
      ['uk', uk],
      ['en', en],
    ] as const) {
      for (const key of flatten(locale)) {
        const value = key.split('.').reduce<unknown>((node, part) => (node as Tree)[part], locale);
        expect({ locale: name, key, empty: value === '' }).toEqual({
          locale: name,
          key,
          empty: false,
        });
      }
    }
  });

  it('gives uk and en exactly the same keys as ru', () => {
    expect(flatten(uk).sort()).toEqual(ruKeys);
    expect(flatten(en).sort()).toEqual(ruKeys);
  });
});
