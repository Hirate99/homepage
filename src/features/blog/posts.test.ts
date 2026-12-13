import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';
import { marked } from 'marked';

import { locales } from '@/i18n/locales';
import { blogHref, posts, postTags } from './posts';

describe('blog', () => {
  it('uses unique slugs and features the latest post first', () => {
    const slugs = posts.map((post) => post.slug);
    assert.equal(new Set(slugs).size, posts.length);
    for (const [i, post] of posts.entries()) {
      assert.match(post.slug, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
      assert.match(post.date, /^\d{4}-\d{2}-\d{2}$/);
      if (i) assert.ok(posts[i - 1].date >= post.date);
    }
  });

  it('preserves the active palette in shareable post and tag links', () => {
    assert.equal(
      blogHref('rain', { tag: 'explainer' }),
      '/blog?song=rain&tag=explainer',
    );
    assert.equal(
      blogHref('orange-day', { slug: 'lean-proofs' }),
      '/blog/lean-proofs?song=orange-day',
    );
  });

  it('renders the proof pipeline terms as bold text in all three languages', () => {
    for (const locale of locales) {
      const file = new URL(
        `./content/lean-proofs.${locale}.md`,
        import.meta.url,
      );
      const tokens = marked.lexer(readFileSync(file, 'utf8'));
      const pipeline = tokens.find(
        (token) => token.type === 'list' && token.ordered,
      );
      assert.ok(pipeline?.type === 'list');
      for (const item of pipeline.items) {
        assert.ok(
          item.tokens?.some(
            (token) =>
              token.type === 'text' &&
              token.tokens?.some((part) => part.type === 'strong'),
          ),
          item.text,
        );
      }
    }
  });

  for (const post of posts) {
    it(`has translated content, tag labels and matching chapter links for ${post.slug}`, () => {
      const counts = locales.map((locale) => {
        const file = new URL(
          `./content/${post.slug}.${locale}.md`,
          import.meta.url,
        );
        const source = readFileSync(file, 'utf8');
        const catalog = new URL(
          `../../../messages/${locale}.json`,
          import.meta.url,
        );
        const labels = JSON.parse(readFileSync(catalog, 'utf8')).Blog.tags;
        assert.ok(
          post.copy[locale].title && post.copy[locale].summary && source.trim(),
        );
        for (const tag of postTags(post)) assert.ok(labels[tag]);
        return marked
          .lexer(source)
          .filter((token) => token.type === 'heading' && token.depth === 2)
          .length;
      });
      assert.equal(new Set(counts).size, 1);
    });
  }
});
