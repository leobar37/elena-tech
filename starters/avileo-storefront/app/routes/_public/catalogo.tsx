import { createFileRoute } from '@tanstack/react-router';
import { avileoKeys } from '@tarileo/avileo-sdk/react';
import { avileo } from '../../../src/lib/avileo';
import Catalog from '../../../src/pages/Catalog';
import { siteConfig } from '../../../src/lib/site-config';

export const Route = createFileRoute('/_public/catalogo')({
  component: Catalog,
  head: () => ({
    meta: [
      { title: `Catálogo | ${siteConfig.name}` },
      { name: 'description', content: `Descubre el catálogo de ${siteConfig.name}.` },
      { property: 'og:title', content: `Catálogo | ${siteConfig.name}` },
      { property: 'og:description', content: `Descubre el catálogo de ${siteConfig.name}.` },
      { property: 'og:type', content: 'website' },
    ],
  }),
  loader: async ({ context }) => {
    await context.queryClient.ensureQueryData({
      queryKey: avileoKeys.catalog(),
      queryFn: () => avileo.business().catalog.list(),
    });
  },
});
