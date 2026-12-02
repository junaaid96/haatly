import { RenderMode, ServerRoute } from '@angular/ssr';

/**
 * Public catalogue pages are server-rendered for fast first paint and SEO;
 * personalised pages (cart, checkout, account, admin) render on the client.
 */
export const serverRoutes: ServerRoute[] = [
  { path: '', renderMode: RenderMode.Server },
  { path: 'products', renderMode: RenderMode.Server },
  { path: 'products/:slug', renderMode: RenderMode.Server },
  { path: 'compare', renderMode: RenderMode.Client },
  { path: 'search', renderMode: RenderMode.Client },
  { path: '**', renderMode: RenderMode.Client },
];
