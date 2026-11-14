const site = {
  name: 'VERSE',
  url: 'https://verse.creova.one',
  logo: '/assets/verse-mark-on-ink.png',
  image: '/assets/verse-social-card.png',
  imageAlt: 'VERSE, a CREOVA imprint, with a technical long-sleeve garment study',
  imageWidth: 1200,
  imageHeight: 630,
};

const pages = {
  'index.html': {
    path: '/',
    title: 'VERSE — A CREOVA imprint',
    description: 'VERSE is CREOVA’s incubating lifestyle imprint for considered garments, everyday objects, House Editions, and future creator collaborations.',
  },
  'field-notes.html': {
    path: '/field-notes',
    title: 'Field Notes — VERSE',
    description: 'Transparent notes on attention, authorship, and what registering interest means while VERSE is still taking shape.',
  },
  'creator-brief.html': {
    path: '/creator-brief',
    title: 'Creator Brief — VERSE',
    description: 'How VERSE intends to approach future Guest Editions with creator credit, clear terms, and responsible expressions of interest.',
  },
};

const escapeAttribute = (value) => String(value)
  .replaceAll('&', '&amp;')
  .replaceAll('"', '&quot;')
  .replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;');

const absoluteUrl = (path) => new URL(path, `${site.url}/`).toString();

const schemaFor = (page) => {
  const pageUrl = absoluteUrl(page.path);
  const imageUrl = absoluteUrl(site.image);

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Brand',
        '@id': `${site.url}/#brand`,
        name: 'VERSE',
        description: 'CREOVA’s incubating lifestyle imprint for considered garments, everyday objects, and future creator editions.',
        url: `${site.url}/`,
        logo: absoluteUrl(site.logo),
        parentOrganization: { '@id': 'https://www.creova.one/#organization' },
      },
      {
        '@type': 'Organization',
        '@id': 'https://www.creova.one/#organization',
        name: 'CREOVA',
        url: 'https://www.creova.one/',
        brand: { '@id': `${site.url}/#brand` },
      },
      {
        '@type': 'WebSite',
        '@id': `${site.url}/#website`,
        name: 'VERSE',
        url: `${site.url}/`,
        publisher: { '@id': 'https://www.creova.one/#organization' },
        about: { '@id': `${site.url}/#brand` },
        inLanguage: 'en-CA',
      },
      {
        '@type': 'WebPage',
        '@id': `${pageUrl}#webpage`,
        name: page.title,
        description: page.description,
        url: pageUrl,
        isPartOf: { '@id': `${site.url}/#website` },
        about: { '@id': `${site.url}/#brand` },
        primaryImageOfPage: {
          '@type': 'ImageObject',
          url: imageUrl,
          width: site.imageWidth,
          height: site.imageHeight,
        },
        inLanguage: 'en-CA',
      },
    ],
  };
};

export const renderMetadata = (fileName) => {
  const page = pages[fileName];
  if (!page) throw new Error(`No metadata configured for ${fileName}`);

  const pageUrl = absoluteUrl(page.path);
  const imageUrl = absoluteUrl(site.image);
  const title = escapeAttribute(page.title);
  const description = escapeAttribute(page.description);
  const imageAlt = escapeAttribute(site.imageAlt);
  const schema = JSON.stringify(schemaFor(page)).replaceAll('<', '\\u003c');

  return [
    `<title>${title}</title>`,
    `<meta name="description" content="${description}" />`,
    '<meta name="robots" content="index,follow,max-image-preview:large" />',
    `<link rel="canonical" href="${pageUrl}" />`,
    `<meta property="og:title" content="${title}" />`,
    `<meta property="og:description" content="${description}" />`,
    `<meta property="og:url" content="${pageUrl}" />`,
    '<meta property="og:type" content="website" />',
    `<meta property="og:site_name" content="${site.name}" />`,
    '<meta property="og:locale" content="en_CA" />',
    `<meta property="og:image" content="${imageUrl}" />`,
    `<meta property="og:image:secure_url" content="${imageUrl}" />`,
    '<meta property="og:image:type" content="image/png" />',
    `<meta property="og:image:width" content="${site.imageWidth}" />`,
    `<meta property="og:image:height" content="${site.imageHeight}" />`,
    `<meta property="og:image:alt" content="${imageAlt}" />`,
    '<meta name="twitter:card" content="summary_large_image" />',
    `<meta name="twitter:title" content="${title}" />`,
    `<meta name="twitter:description" content="${description}" />`,
    `<meta name="twitter:image" content="${imageUrl}" />`,
    `<meta name="twitter:image:alt" content="${imageAlt}" />`,
    `<script type="application/ld+json">${schema}</script>`,
  ].join('\n    ');
};

export const injectSiteMetadata = (html, fileName) => {
  const marker = '<!-- SITE_META -->';
  if (!html.includes(marker)) throw new Error(`${fileName} is missing ${marker}`);
  return html.replace(marker, renderMetadata(fileName));
};

export const metadataPages = Object.freeze(Object.keys(pages));
