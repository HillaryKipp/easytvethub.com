import { defineCloudflareConfig } from '@opennextjs/cloudflare';
import staticAssetsIncrementalCache from '@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache';

// Serve prerendered pages (/, directory pages, etc.) from the Worker's static assets
// instead of re-rendering them inside the Worker on every request.
export default defineCloudflareConfig({
  incrementalCache: staticAssetsIncrementalCache,
});
