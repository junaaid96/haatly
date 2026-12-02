import { toProductQuery } from './product-list.page';

describe('toProductQuery', () => {
  it('uses sensible defaults', () => {
    expect(toProductQuery({})).toEqual({
      q: undefined,
      category: undefined,
      brand: undefined,
      minPrice: undefined,
      maxPrice: undefined,
      minRating: undefined,
      inStock: false,
      onSale: false,
      featured: false,
      sort: 'relevance',
      page: 0,
      size: 12,
    });
  });

  it('parses URL params into a typed query', () => {
    const q = toProductQuery({ category: 'home-office', brand: 'nordlys', maxPrice: '300', inStock: 'true', sort: 'price_asc', page: '2' });
    expect(q.category).toBe('home-office');
    expect(q.brand).toEqual(['nordlys']);
    expect(q.maxPrice).toBe(300);
    expect(q.inStock).toBe(true);
    expect(q.sort).toBe('price_asc');
    expect(q.page).toBe(2);
  });

  it('keeps multiple brands', () => {
    expect(toProductQuery({ brand: ['aurum', 'pulse'] }).brand).toEqual(['aurum', 'pulse']);
  });
});
