import type { D1Database } from '@cloudflare/workers-types';
import { describe, expect, it } from 'vitest';
import { homeCards, homeSections, homeCountSql } from './homeCategories';

const category = (id: number, slug: string, parent_id: number | null = null) =>
  ({ id, slug, parent_id, name: slug, created_at: '', public_id: null });

describe('home category cards', () => {
  it('expands just the league root and preserves unrelated roots', () => {
    const rows = [category(1, 'football-leagues'), category(2, 'national-teams'),
      category(3, 'bundesliga', 1), category(4, 'bayern-munich', 3), category(5, 'other'),
      category(6, 'la-liga', 1), category(7, 'serie-a', 1), category(8, 'premier-league', 1),
      category(9, 'ligue-1', 1)];
    expect(homeSections(rows).map(c => c.id)).toEqual([2, 8, 6, 7, 3, 9, 5]);
    expect(homeSections([rows[0]])).toEqual([rows[0]]);
  });

  it('reuses only counts and refreshes when the tree changes', async () => {
    let calls = 0;
    const db = { prepare: () => ({ bind: () => ({ all: async () => {
      calls++;
      return { results: [{root: 2, total: 9}] };
    } }) }) } as unknown as D1Database;
    const rows = [category(2, 'national-teams'), category(1, 'football-leagues')];
    expect(await homeCards(db, rows, c => c.name)).toHaveLength(1);
    expect((await homeCards(db, rows, () => 'Teams'))[0].text).toBe('Teams');
    expect(calls).toBe(1);
    await homeCards(db, [...rows, category(3, 'serie-a', 1)], c => c.name);
    expect(calls).toBe(2);
  });

  it('counts unique active products in enabled subtrees and omits empty divisions', async () => {
    // The storefront tsconfig only includes Cloudflare types. SQLite runs in Node 22 tests.
    const sqliteModule = 'node:sqlite';
    const { DatabaseSync } = await import(sqliteModule);
    const db = new DatabaseSync(':memory:');
    try {
      db.exec(`CREATE TABLE categories(id INTEGER PRIMARY KEY,parent_id INTEGER,enabled INTEGER);
        CREATE TABLE products(id INTEGER PRIMARY KEY,catalog_category_id INTEGER,active INTEGER);
        CREATE TABLE product_categories(product_id INTEGER,category_id INTEGER);
        INSERT INTO categories VALUES(1,NULL,1),(2,1,1),(3,2,1),(4,2,0),(5,1,1),(6,NULL,1);
        INSERT INTO products VALUES(10,3,1),(11,2,1),(12,3,0),(13,4,1),(14,NULL,1),(15,6,1);
        INSERT INTO product_categories VALUES(10,2),(10,3),(14,3),(12,5);`);
      expect(db.prepare(homeCountSql).all('[2,5,6]')).toEqual([{root:2,total:3},{root:6,total:1}]);
    } finally { db.close(); }
  });
});
