import { QueryParserHint } from './query-hint';

describe('QueryParserHint.budget', () => {
  it.each([
    ['home office under $500', 500],
    ['gift below 40', 40],
    ['camping kit $250', 250],
    ['budget of 99.5 for skincare', 99.5],
  ])('%s → %d', (text, expected) => {
    expect(QueryParserHint.budget(text)).toBe(expected);
  });

  it('returns null when no budget is mentioned', () => {
    expect(QueryParserHint.budget('cozy reading corner')).toBeNull();
  });
});
