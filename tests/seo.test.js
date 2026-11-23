import { beforeAll, describe, expect, it } from 'vitest';
import Page from '../models/Page.js';
import { siteUrl } from '../config/env.js';
import { metaForPath, renderHeadTags } from '../services/seo.js';
import { seedSite } from './helpers.js';

describe('SEO head tags', () => {
  beforeAll(async () => {
    await seedSite();
    const content = { title: "Costs $& and $' more", seo: {}, sections: [] };
    await Page.create({ slug: 'pricing', pageType: 'custom', draft: content, published: content, status: 'published' });
  });

  it('keeps "$" sequences in titles literally', async () => {
    const meta = await metaForPath('/pricing');
    expect(meta.title).toContain("Costs $& and $' more");

    // Same replacement the production server applies to index.html.
    const html = '<head><title>App</title></head><body>BODY</body>';
    const out = html.replace(/<title>.*?<\/title>/s, () => renderHeadTags(meta));
    expect(out).toContain("<title>Costs $&amp; and $' more");
    expect(out.match(/BODY/g)).toHaveLength(1); // "$'" must not copy the rest of the document into <head>
  });

  it('uses one canonical address per page', async () => {
    expect((await metaForPath('/pricing/')).canonical).toBe(`${siteUrl}/pricing`);
    expect((await metaForPath('/home')).canonical).toBe(`${siteUrl}/`);
    expect((await metaForPath('/')).canonical).toBe(`${siteUrl}/`);
  });
});
