import { createFileRoute } from '@tanstack/react-router';
import { avileoKeys } from '@tarileo/avileo-sdk/react';
import { avileo } from '../../../src/lib/avileo';
import { toStoreCatalog } from '../../../src/lib/catalog';
import ProductDetail from '../../../src/pages/ProductDetail';
import { siteConfig } from '../../../src/lib/site-config';

export const Route = createFileRoute('/_public/producto/$id')({
  component: ProductDetail,
  loader: async ({ context, params }) => {
    const catalog = await context.queryClient.ensureQueryData({
      queryKey: avileoKeys.catalog(),
      queryFn: () => avileo.business().catalog.list(),
    });
    const product = toStoreCatalog(catalog).find((p) => p.id === params.id) ?? null;
    return { product };
  },
  head: ({ loaderData }) => {
    const product = loaderData?.product;
    if (!product) {
      return {
        meta: [
          { title: `Producto | ${siteConfig.name}` },
          { name: 'description', content: siteConfig.description },
        ],
      };
    }
    return {
      meta: [
        { title: `${product.name} | ${siteConfig.name}` },
        { name: 'description', content: product.description },
        { property: 'og:title', content: `${product.name} | ${siteConfig.name}` },
        { property: 'og:description', content: product.description },
        { property: 'og:image', content: product.imageUrl ?? undefined },
        { property: 'og:type', content: 'product' },
        { name: 'twitter:card', content: 'summary_large_image' },
      ],
      scripts: [
        {
          type: 'application/ld+json',
          children: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'Product',
            name: product.name,
            description: product.description,
            image: product.imageUrl,
            offers: {
              '@type': 'Offer',
              price: product.price,
              priceCurrency: siteConfig.currencyCode,
              availability:
                product.stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
            },
          }),
        },
      ],
    };
  },
});
