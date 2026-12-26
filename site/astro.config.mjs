import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';

export default defineConfig({
  site: 'https://titlegraph.org',
  integrations: [
    starlight({
      title: 'TitleGraph',
      description:
        'The open AT Protocol data standard for film, television, streaming availability, festivals, and talent.',
      logo: {
        src: './src/assets/logo.svg',
      },
      favicon: '/favicon.svg',
      social: [
        {
          icon: 'github',
          label: 'GitHub',
          href: 'https://github.com/titlegraph/standard',
        },
        {
          icon: 'external',
          label: 'OpenMDb',
          href: 'https://openmdb.app',
        },
      ],
      editLink: {
        baseUrl: 'https://github.com/titlegraph/standard/edit/main/site/',
      },
      customCss: ['./src/styles/custom.css'],
      sidebar: [
        {
          label: 'Overview & Architecture',
          items: [
            { label: 'Core Architecture', slug: 'guides/architecture' },
            { label: 'Hub, Spoke & Trust Model', slug: 'guides/canonical-and-spokes' },
          ],
        },
        {
          label: 'Implementation Guides',
          items: [
            { label: 'Writing Compatible Records', slug: 'guides/writing-records' },
            { label: 'Bluesky Post Context & Threads', slug: 'guides/bluesky-discussions' },
            { label: 'Reviews, Collections & Industry', slug: 'guides/social-and-industry' },
          ],
        },
        {
          label: 'Lexicon Reference',
          autogenerate: { directory: 'lexicons' },
        },
      ],
    }),
  ],
});
