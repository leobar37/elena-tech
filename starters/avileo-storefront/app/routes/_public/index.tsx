import { createFileRoute } from '@tanstack/react-router';
import { avileoKeys } from '@tarileo/avileo-sdk/react';
import { avileo } from '../../../src/lib/avileo';
import Home from '../../../src/pages/Home';
import { siteConfig } from '../../../src/lib/site-config';

export const Route = createFileRoute('/_public/')({
  component: Home,
  head: () => ({
    meta: [
      { title: `${siteConfig.name} | ${siteConfig.tagline}` },
      { name: 'description', content: siteConfig.description },
      { property: 'og:title', content: `${siteConfig.name} | ${siteConfig.tagline}` },
      { property: 'og:description', content: siteConfig.description },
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
