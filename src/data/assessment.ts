export type TestCategory = 'uppercase' | 'lowercase' | 'sounds' | 'shapes' | 'colors' | 'numbers';
export type TestItem = { id: string; category: TestCategory; answer: string; display?: string; shape?: string; color?: string };
export type Mark = 'got' | 'practice' | 'skip';
export type TestResult = { item: TestItem; mark: Mark };

export const CATEGORIES: { id: TestCategory; title: string; prompt: string }[] = [
  { id: 'uppercase', title: 'Uppercase letters', prompt: 'What letter is this?' },
  { id: 'lowercase', title: 'Lowercase letters', prompt: 'What letter is this?' },
  { id: 'sounds', title: 'Letter sounds', prompt: 'What sound does this letter make?' },
  { id: 'shapes', title: 'Shapes', prompt: 'What shape is this?' },
  { id: 'colors', title: 'Colors', prompt: 'What color is this?' },
  { id: 'numbers', title: 'Numbers 1–20', prompt: 'What number is this?' },
];

export function createTestItems(shapes: { id: string; name: string }[]): TestItem[] {
  const letters = 'abcdefghijklmnopqrstuvwxyz'.split('');
  const colors = [
    ['Red', '#D62828'], ['Orange', '#EF821A'], ['Yellow', '#F8D52B'],
    ['Green', '#22863A'], ['Blue', '#2167D5'], ['Purple', '#823EAB'],
    ['Pink', '#F19AC0'], ['Brown', '#815333'], ['Black', '#161616'],
    ['White', '#FFFFFF'], ['Gray', '#888888'],
  ];
  return [
    ...(['uppercase', 'lowercase', 'sounds'] as const).flatMap(category => letters.map(letter => ({
      id: `${category}:${letter}`, category, answer: letter.toUpperCase(),
      display: category === 'uppercase' ? letter.toUpperCase() : category === 'lowercase' ? letter : `${letter.toUpperCase()}${letter}`,
    }))),
    ...shapes.map(shape => ({ id: `shapes:${shape.id}`, category: 'shapes' as const, answer: shape.name, shape: shape.id })),
    ...colors.map(([name, color]) => ({ id: `colors:${name}`, category: 'colors' as const, answer: name, color })),
    ...Array.from({ length: 20 }, (_, index) => ({ id: `numbers:${index + 1}`, category: 'numbers' as const, answer: String(index + 1), display: String(index + 1) })),
  ];
}

export function shuffled<T>(items: readonly T[]): T[] {
  const copy = [...items];
  for (let index = copy.length - 1; index > 0; index--) {
    const next = Math.floor(Math.random() * (index + 1));
    [copy[index], copy[next]] = [copy[next], copy[index]];
  }
  return copy;
}

export function summarize(results: TestResult[]) {
  return {
    got: results.filter(result => result.mark === 'got').length,
    practice: results.filter(result => result.mark === 'practice').length,
    skipped: results.filter(result => result.mark === 'skip').length,
    review: results.filter(result => result.mark !== 'got').map(result => result.item),
  };
}
