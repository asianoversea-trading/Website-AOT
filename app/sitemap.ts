import { MetadataRoute } from 'next';
import { productKeys } from '@/lib/product-keys';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://aotfruit.com';
  const locales = ['th', 'en', 'zh'];
  const paths = ['', '/about', '/products', '/logistics', '/contact'];

  // Base routes for all languages
  const sitemapEntries: MetadataRoute.Sitemap = [];

  for (const locale of locales) {
    for (const path of paths) {
      sitemapEntries.push({
        url: `${baseUrl}/${locale}${path}`,
        lastModified: new Date(),
        changeFrequency: 'weekly',
        priority: path === '' ? 1.0 : 0.8,
      });
    }

    for (const productKey of productKeys) {
      sitemapEntries.push({
        url: `${baseUrl}/${locale}/products/${productKey}`,
        lastModified: new Date(),
        changeFrequency: 'weekly',
        priority: 0.7,
      });
    }
  }

  return sitemapEntries;
}
