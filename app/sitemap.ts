import type { MetadataRoute } from 'next';
import { siteLinks } from './site-navigation';

export default function sitemap(): MetadataRoute.Sitemap {
  return Object.values(siteLinks).map(path => ({
    url: `https://www.niksupports.com${path}`,
  }));
}
