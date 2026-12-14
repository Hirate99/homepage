import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { isInternalMemoPath, memoRewritePath } from './routes';

const rewrite = (url: string) => {
  const { pathname, searchParams } = new URL(url, 'https://example.test');
  return memoRewritePath(pathname, searchParams);
};

describe('memo routes', () => {
  it('maps the archive and its filters onto prerendered paths', () => {
    assert.equal(rewrite('/zh/blog?song=rain'), '/zh/memo/rain');
    assert.equal(rewrite('/en/blog/?song=rain'), '/en/memo/rain');
    assert.equal(
      rewrite('/ja/blog?song=rain&tag=lean'),
      '/ja/memo/rain/tag/lean',
    );
  });

  it('falls back like the pages did for missing or invalid queries', () => {
    assert.equal(rewrite('/zh/blog'), '/zh/memo/orange-day');
    assert.equal(rewrite('/zh/blog?song=nope'), '/zh/memo/orange-day');
    assert.equal(
      rewrite('/zh/blog?song=rain&song=rain'),
      '/zh/memo/orange-day',
    );
    assert.equal(rewrite('/zh/blog?song=rain&tag=nope'), '/zh/memo/rain');
    assert.equal(rewrite('/zh/blog?tag=lean&tag=lean'), '/zh/memo/orange-day');
  });

  it('maps posts, including unknown slugs that then 404', () => {
    assert.equal(
      rewrite('/en/blog/lean-proofs?song=rain&tag=lean'),
      '/en/memo/rain/post/lean-proofs',
    );
    assert.equal(
      rewrite('/en/blog/missing'),
      '/en/memo/orange-day/post/missing',
    );
  });

  it('leaves other pages alone', () => {
    assert.equal(rewrite('/zh'), null);
    assert.equal(rewrite('/blog'), null);
    assert.equal(rewrite('/fr/blog'), null);
    assert.equal(rewrite('/zh/blog/a/b'), null);
    assert.equal(rewrite('/zh/blogs'), null);
  });

  it('recognizes direct requests for the internal paths', () => {
    assert.ok(isInternalMemoPath('/zh/memo'));
    assert.ok(isInternalMemoPath('/zh/memo/rain'));
    assert.ok(!isInternalMemoPath('/zh/memos'));
    assert.ok(!isInternalMemoPath('/zh/blog'));
  });
});
