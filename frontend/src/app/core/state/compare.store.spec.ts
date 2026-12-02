import { TestBed } from '@angular/core/testing';
import { CompareStore, MAX_COMPARE } from './compare.store';

describe('CompareStore', () => {
  let store: CompareStore;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    store = TestBed.inject(CompareStore);
  });

  it('toggles products and persists them', () => {
    store.toggle(1);
    store.toggle(2);
    expect(store.ids()).toEqual([1, 2]);
    expect(JSON.parse(localStorage.getItem('ht.compare')!)).toEqual([1, 2]);
    store.toggle(1);
    expect(store.ids()).toEqual([2]);
  });

  it(`never holds more than ${MAX_COMPARE} products`, () => {
    for (let i = 1; i <= MAX_COMPARE + 2; i++) store.toggle(i);
    expect(store.count()).toBe(MAX_COMPARE);
  });
});
