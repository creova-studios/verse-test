import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { injectSiteMetadata, metadataPages } from './site-metadata.mjs';

const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
const css = await readFile(new URL('../styles.css', import.meta.url), 'utf8');
const script = await readFile(new URL('../script.js', import.meta.url), 'utf8');
const architecture = await readFile(new URL('../docs/brand/architecture.md', import.meta.url), 'utf8');
const fieldNotes = await readFile(new URL('../field-notes.html', import.meta.url), 'utf8');
const creatorBrief = await readFile(new URL('../creator-brief.html', import.meta.url), 'utf8');
const devServer = await readFile(new URL('../scripts/dev.mjs', import.meta.url), 'utf8');
const buildScript = await readFile(new URL('../scripts/build.mjs', import.meta.url), 'utf8');
const pageSources = { 'index.html': html, 'field-notes.html': fieldNotes, 'creator-brief.html': creatorBrief };
const renderedPages = Object.fromEntries(metadataPages.map((file) => [file, injectSiteMetadata(pageSources[file], file)]));
const { onRequestPost } = await import(new URL('../functions/api/interest.js', import.meta.url));

test('preview states the incubating status without commerce', () => {
  assert.match(html, /In development/i);
  assert.match(html, /Release unannounced/i);
  assert.match(html, /Nothing for sale/i);
  assert.match(html, /not a preorder/i);
  assert.doesNotMatch(html, /add to cart|checkout|buy now|launching on|countdown/i);
});

test('page has semantic structure and accessible navigation', () => {
  for (const element of ['header', 'nav', 'main', 'section', 'footer']) {
    assert.match(html, new RegExp(`<${element}[\\s>]`, 'i'));
  }
  assert.match(html, /aria-controls="site-nav"/);
  assert.match(html, /<h1[\s>]/i);
  assert.match(renderedPages['index.html'], /<title>[^<]+<\/title>/i);
  assert.doesNotMatch(`${html}\n${fieldNotes}\n${creatorBrief}`, /class="brand-lockup"[^>]+aria-label/i);
  assert.doesNotMatch(html, /class="studio-mark-action"[^>]+aria-label/i);
});

test('interaction styling respects keyboard and motion preferences', () => {
  assert.match(css, /:focus-visible/);
  assert.match(css, /--focus-color/);
  assert.match(css, /prefers-reduced-motion/);
  assert.match(css, /min-height:\s*44px/);
});

test('gold surfaces use AA contrast ink and media reserve intrinsic space', () => {
  assert.match(css, /--oxblood-ink:\s*#160708/i);
  assert.match(css, /\.field-studio\s*\{[^}]+color:\s*var\(--paper\)/i);
  assert.match(css, /\.interest-section[^}]+color:\s*var\(--oxblood-ink\)/i);
  assert.match(css, /\.editorial-cta[^}]+color:\s*var\(--oxblood-ink\)/i);
  assert.doesNotMatch(css, /\.study-gold\s*\{[^}]+color:\s*var\(--white\)/i);
  assert.equal((html.match(/<img[^>]+(?:long-sleeve|shell|object)-study\.svg[^>]+width="760"[^>]+height="980"/gi) || []).length, 4);
});

test('opening sequence is non-blocking, palette-led, and motion-safe', () => {
  assert.match(html, /data-site-intro[^>]+hidden[^>]+aria-hidden="true"/i);
  assert.match(html, /intro-panel-left[\s\S]*A CREOVA imprint/i);
  assert.match(html, /intro-panel-right[\s\S]*In development/i);
  assert.match(html, /intro-tag-hanger[\s\S]*intro-cloth-tag[\s\S]*Field tag \/ 001/i);
  assert.match(css, /\.intro-panel-left[^}]+var\(--oxblood\)/i);
  assert.match(css, /\.intro-panel-right[^}]+var\(--paper\)/i);
  assert.match(css, /@keyframes intro-tag-sway/i);
  assert.match(script, /sessionStorage\.getItem\(['"]verse-intro-seen['"]\)/i);
  assert.match(script, /prefers-reduced-motion:\s*reduce/i);
  assert.match(script, /data-leaving['"],\s*['"]['"]\),\s*3200/i);
  assert.match(script, /},\s*4000\);/i);
});

test('interactive compositions retain alignment at narrow and tablet widths', () => {
  assert.match(css, /\.studio-choice-row\s*\{[^}]*grid-template-columns:\s*repeat\(3, minmax\(0, 1fr\)\)/i);
  assert.match(css, /@media \(min-width:\s*64rem\)[\s\S]*?\.field-studio-workbench\s*\{[^}]*grid-template-columns:\s*minmax\(0, 7fr\) minmax\(24rem, 5fr\)/i);
  assert.match(css, /@media \(max-width:\s*31rem\)[\s\S]*?\.studio-choice-row\s*\{[^}]*grid-template-columns:\s*1fr/i);
});

test('mobile navigation supports keyboard dismissal', () => {
  assert.match(script, /event\.key\s*===\s*['"]Escape['"]/);
  assert.match(script, /menuButton\?\.focus\(\)/);
  assert.match(css, /@media \(max-width:\s*31rem\)[\s\S]*?\.menu-button\s*\{[^}]*min-width:\s*6rem/i);
  assert.match(css, /@media \(max-width:\s*31rem\)[\s\S]*?\.editorial-hero h1\s*\{[^}]*font-size:\s*clamp\(2\.75rem, 13\.2vw, 3\.25rem\)[^}]*overflow-wrap:\s*normal/i);
});

test('public build includes security and discovery metadata', async () => {
  const headers = await readFile(new URL('../public/_headers', import.meta.url), 'utf8');
  const robots = await readFile(new URL('../public/robots.txt', import.meta.url), 'utf8');
  const sitemap = await readFile(new URL('../public/sitemap.xml', import.meta.url), 'utf8');

  assert.match(headers, /Content-Security-Policy:/i);
  assert.match(headers, /Strict-Transport-Security:/i);
  assert.match(headers, /Permissions-Policy:/i);
  assert.match(robots, /Sitemap:\s*https:\/\/verse\.creova\.one\/sitemap\.xml/i);
  assert.match(sitemap, /<loc>https:\/\/verse\.creova\.one\/<\/loc>/i);
  assert.match(sitemap, /\/field-notes<\/loc>/i);
  assert.match(sitemap, /\/creator-brief<\/loc>/i);
  assert.match(buildScript, /injectSiteMetadata/);
  assert.match(devServer, /injectSiteMetadata/);
});

test('every public page has complete social metadata and truthful structured data', async () => {
  for (const [file, page] of Object.entries(renderedPages)) {
    assert.match(page, /<meta name="description" content="[^"]+"/i, file);
    assert.match(page, /<link rel="canonical" href="https:\/\/verse\.creova\.one\/[^"]*"/i, file);
    assert.match(page, /property="og:site_name" content="VERSE"/i, file);
    assert.match(page, /property="og:image" content="https:\/\/verse\.creova\.one\/assets\/verse-social-card\.png"/i, file);
    assert.match(page, /property="og:image:width" content="1200"/i, file);
    assert.match(page, /property="og:image:height" content="630"/i, file);
    assert.match(page, /name="twitter:card" content="summary_large_image"/i, file);
    assert.match(page, /name="twitter:image:alt"/i, file);

    const schemaMatch = page.match(/<script type="application\/ld\+json">([^<]+)<\/script>/i);
    assert.ok(schemaMatch, `${file} should include JSON-LD`);
    const schema = JSON.parse(schemaMatch[1]);
    const types = schema['@graph'].map((entry) => entry['@type']);
    assert.deepEqual(types, ['Brand', 'Organization', 'WebSite', 'WebPage']);
    assert.doesNotMatch(schemaMatch[1], /SoftwareApplication|Product/);
  }

  const socialCard = await readFile(new URL('../assets/verse-social-card.png', import.meta.url));
  assert.equal(socialCard.readUInt32BE(16), 1200);
  assert.equal(socialCard.readUInt32BE(20), 630);
});

test('brand architecture preserves the public evidence boundary', () => {
  assert.match(architecture, /endorsed lifestyle imprint/i);
  assert.match(architecture, /Internal only unless separately cleared/i);
  assert.match(architecture, /No release date or commerce promise/i);
  assert.match(architecture, /House Editions/i);
  assert.match(architecture, /Guest Editions/i);
  assert.match(architecture, /Never present opt-ins as revenue/i);
});

test('interest form is explicit about consent and non-transactional status', () => {
  assert.match(html, /name="consent"[^>]+required/i);
  assert.match(html, /interest list—not a preorder, reservation, or promise of access/i);
  assert.match(html, /privacy policy/i);
  assert.match(html, /name="intent"/i);
  assert.match(html, /no shop, preorder, reservation list, confirmed price, or announced release date/i);
  assert.match(html, /guaranteed update schedule/i);
});

test('customer preview offers useful interactions and honest answers', () => {
  assert.match(html, /data-copy-study/i);
  assert.match(html, /data-share-study/i);
  assert.match(html, /What happens after I register\?/i);
  assert.match(html, /How can artists and creators take part\?/i);
  assert.match(html, /Form, material, and making notes/i);
  assert.match(script, /navigator\.clipboard\.writeText/);
  assert.match(script, /document\.execCommand\(['"]copy['"]\)/);
  assert.match(script, /navigator\.share/);
  assert.match(script, /AbortError/);
  assert.match(html, /data-compose-another/i);
  assert.match(html, /Shuffle cues/i);
  assert.match(script, /studioOptions/);
  assert.match(script, /A new study direction has been composed/i);
});

test('Field Studio is customer-led, public-safe, and motion-aware', () => {
  assert.match(html, /data-field-studio/i);
  assert.match(html, /Compose a[\s\S]*direction/i);
  assert.match(html, /not a product configurator, reservation, or released garment/i);
  assert.match(html, /data-form="relaxed"[^>]+data-weather="open"[^>]+data-ritual="worn"/i);
  assert.match(html, /data-studio-choice="form"[^>]+data-value="precise"/i);
  assert.match(html, /data-studio-choice="weather"[^>]+data-value="layered"/i);
  assert.match(html, /data-studio-choice="ritual"[^>]+data-value="carried"/i);
  assert.match(html, /data-follow-study/i);
  assert.match(html, /Concept study \/ nothing for sale/i);
  assert.match(script, /getStudyNumber/);
  assert.match(script, /renderStudio/);
  assert.match(script, /prefers-reduced-motion:\s*reduce/i);
  assert.match(html, /data-studio-view="composition"[^>]+aria-pressed="true"/i);
  assert.match(html, /data-studio-view="ease"[^>]+aria-pressed="false"/i);
  assert.match(html, /data-ease-part="body"[^>]+role="button"[^>]+tabindex="0"/i);
  assert.match(html, /data-ease-intensity[^>]+aria-label="Ease table lift intensity"/i);
  assert.match(html, /data-reading-form-title/i);
  assert.match(html, /27 public directions/i);
  assert.match(html, /studio-field-tag/i);
  assert.match(html, /data-study-form/i);
  assert.match(script, /setEasePart/);
  assert.match(script, /playEaseTour/);
  assert.match(script, /getStudyUrl/);
  assert.match(script, /new URL\(['"]https:\/\/verse\.creova\.one\/['"]\)/i);
  assert.match(script, /history\.replaceState/i);
  assert.match(script, /url\.searchParams\.set\(name, value\)/i);
  assert.match(css, /\.ease-part\[data-active\]/i);
  assert.match(css, /\.studio-reading/i);
  assert.doesNotMatch(script, /setInterval|data-outfit-story|outfitResponses/i);
  assert.doesNotMatch(html, /Living Story|The layer[\s\S]*dilemma|data-outfit-choice/i);
  assert.doesNotMatch(css, /character-enter|story-character|outfit-layer/i);
  assert.doesNotMatch(script, /Tapered Cargo|Selvedge Trucker|FW 2026|Style No\.|fit sample/i);
});

test('field notes and creator brief add substance without premature claims', () => {
  assert.match(html, /href="\/field-notes"/i);
  assert.match(html, /href="\/creator-brief"/i);
  assert.match(fieldNotes, /Attention before announcement/i);
  assert.match(fieldNotes, /They are not revenue, confirmed demand/i);
  assert.match(creatorBrief, /not an open call or offer of work/i);
  assert.match(creatorBrief, /scope, rights, fees, timeline, approvals, and exit conditions/i);
  assert.match(creatorBrief, /not an application, selection, contract, or promise/i);
  assert.doesNotMatch(fieldNotes, /class="brand-mark"|class="footer-mark"/i);
  assert.doesNotMatch(creatorBrief, /class="brand-mark"|class="footer-mark"/i);
  assert.doesNotMatch(`${fieldNotes}\n${creatorBrief}`, /apply now|submissions are open|guaranteed collaboration|buy now/i);
});

test('creator pathway can preselect collaboration interest', () => {
  assert.match(creatorBrief, /\?intent=collaborate#interest/);
  assert.match(script, /URLSearchParams/);
  assert.match(script, /\['wear', 'collaborate', 'follow'\]/);
});

test('local preview resolves the same clean editorial URLs as Cloudflare', () => {
  assert.match(devServer, /extname\(relativePath\)/);
  assert.match(devServer, /`\$\{relativePath\}\.html`/);
  assert.match(devServer, /join\(root, 'public', requestedPath\)/);
  assert.match(html, /<!-- SITE_META -->/);
  assert.doesNotMatch(`${html}\n${fieldNotes}\n${creatorBrief}`, /href="[^"]+\.html/i);
});

test('site exposes favicon and organization metadata', async () => {
  const favicon = await readFile(new URL('../public/favicon.svg', import.meta.url), 'utf8');
  const markOnInk = await readFile(new URL('../assets/verse-mark-on-ink.png', import.meta.url));
  const markOnPaper = await readFile(new URL('../assets/verse-mark-on-paper.png', import.meta.url));
  assert.match(html, /rel="icon"[^>]+favicon\.svg/i);
  assert.match(html, /rel="icon"[^>]+verse-mark-on-ink\.png/i);
  assert.match(html, /rel="apple-touch-icon"[^>]+verse-mark-on-ink\.png/i);
  assert.doesNotMatch(html, /class="brand-mark"|class="footer-mark"/i);
  assert.match(html, /itemscope itemtype="https:\/\/schema\.org\/Organization"/i);
  assert.match(favicon, /<svg/i);
  assert.ok(markOnInk.byteLength > 1000);
  assert.ok(markOnPaper.byteLength > 1000);
});

test('interest endpoint validates and stores a consented signal', async () => {
  const calls = [];
  const database = {
    prepare(sql) {
      return {
        bind(...values) {
          calls.push({ sql, values });
          return { run: async () => ({ success: true }) };
        },
      };
    },
  };
  const request = new Request('https://verse.creova.one/api/interest', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: 'person@example.com',
      intent: 'wear',
      form: 'precise',
      weather: 'layered',
      ritual: 'carried',
      consent: 'yes',
    }),
  });
  const response = await onRequestPost({ request, env: { INTEREST_DB: database } });

  assert.equal(response.status, 200);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].values[1], 'person@example.com');
  assert.deepEqual(calls[0].values.slice(3, 6), ['precise', 'layered', 'carried']);
});
