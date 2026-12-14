import { defineCloudflareConfig } from '@opennextjs/cloudflare';
import staticAssetsIncrementalCache from '@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache';

// The Memo pages are prerendered (see src/features/blog/routes.ts). Serving
// them from static assets, and intercepting the cache before the Next server
// loads, lets a cold Worker answer them without initializing Next. Nothing is
// revalidated at runtime, so the read-only static-assets cache is enough.
export default defineCloudflareConfig({
  incrementalCache: staticAssetsIncrementalCache,
  enableCacheInterception: true,
});
