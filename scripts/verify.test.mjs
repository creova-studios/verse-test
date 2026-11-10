import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
const css = await readFile(new URL('../styles.css', import.meta.url), 'utf8');
const script = await readFile(new URL('../script.js', import.meta.url), 'utf8');
const architecture = await readFile(new URL('../docs/brand/architecture.md', import.meta.url), 'utf8');
const fieldNotes = await readFile(new URL('../field-notes.html', import.meta.url), 'utf8');
const creatorBrief = await readFile(new URL('../creator-brief.html', import.meta.url), 'utf8');
const devServer = await readFile(new URL('../scripts/dev.mjs', import.meta.url), 'utf8');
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
  assert.match(html, /<title>[^<]+<\/title>/i);
  assert.doesNotMatch(`${html}\n${fieldNotes}\n${creatorBrief}`, /class="brand-lockup"[^>]+aria-label/i);
  assert.doesNotMatch(html, /class="desk-mark"[^>]+aria-label/i);
});

test('interaction styling respects keyboard and motion preferences', () => {
  assert.match(css, /:focus-visible/);
  assert.match(css, /--focus-color/);
  assert.match(css, /prefers-reduced-motion/);
  assert.match(css, /min-height:\s*44px/);
});

test('gold surfaces use AA contrast ink and media reserve intrinsic space', () => {
  assert.match(css, /--oxblood-ink:\s*#160708/i);
  assert.match(css, /\.signal-section[^}]+color:\s*var\(--oxblood-ink\)/i);
  assert.match(css, /\.interest-section[^}]+color:\s*var\(--oxblood-ink\)/i);
  assert.match(css, /\.editorial-cta[^}]+color:\s*var\(--oxblood-ink\)/i);
  assert.doesNotMatch(css, /\.study-gold\s*\{[^}]+color:\s*var\(--white\)/i);
  assert.equal((html.match(/<img[^>]+(?:long-sleeve|shell|object)-study\.svg[^>]+width="760"[^>]+height="980"/gi) || []).length, 5);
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
  assert.match(css, /\.mark-action\s*\{[^}]*grid-template-columns:\s*3\.25rem minmax\(0, 1fr\)/i);
  assert.match(css, /@media \(min-width:\s*64rem\)[\s\S]*?\.composition-desk\s*\{[^}]*grid-template-columns:\s*5fr 7fr/i);
  assert.doesNotMatch(css, /@media \(max-width:\s*31rem\)[\s\S]*?\.choice-row\s*\{[^}]*grid-template-columns:\s*1fr/i);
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
  assert.match(html, /data-copy-verse/i);
  assert.match(html, /data-share-verse/i);
  assert.match(html, /What happens after I register\?/i);
  assert.match(html, /How can artists and creators take part\?/i);
  assert.match(html, /Form, material, and making notes/i);
  assert.match(script, /navigator\.clipboard\.writeText/);
  assert.match(script, /document\.execCommand\(['"]copy['"]\)/);
  assert.match(script, /navigator\.share/);
  assert.match(script, /AbortError/);
  assert.match(html, /data-randomize-verse/i);
  assert.match(html, /Surprise me/i);
  assert.match(script, /promptOptions/);
  assert.match(script, /A new verse has been composed/i);
});

test('living story provides character, wardrobe, expression, and reduced-motion states', () => {
  assert.match(html, /data-outfit-story/i);
  assert.match(html, /The layer[\s\S]*dilemma/i);
  assert.match(html, /data-story-expression="neutral"/i);
  assert.match(html, /expression-uncertain/i);
  assert.match(html, /expression-amused/i);
  assert.match(html, /expression-confident/i);
  assert.match(html, /data-outfit-choice="overshirt"/i);
  assert.match(html, /data-outfit-choice="shell"/i);
  assert.match(html, /data-outfit-choice="guest"/i);
  assert.match(html, /data-story-replay/i);
  assert.match(html, /Conceptual garments \/ nothing for sale/i);
  assert.match(script, /outfitResponses/);
  assert.match(script, /setStoryState/);
  assert.match(script, /prefers-reduced-motion:\s*reduce/i);
  assert.doesNotMatch(script, /setInterval/);
  assert.match(css, /\.verse-stage\s*\{[^}]*overflow:\s*hidden/i);
  assert.doesNotMatch(css, /\.verse-line\s*\{[^}]*opacity:/i);
  assert.doesNotMatch(css, /data-story-state="try"\]\s+\.outfit-layer/i);
  assert.match(css, /@media \(prefers-reduced-motion:\s*reduce\)[\s\S]*?\.verse-stage figcaption button\s*\{[^}]*display:\s*none/i);
});

test('studio signal rotates only public-safe content with customer controls', () => {
  assert.match(html, /data-signal-deck[^>]+data-rotate-ms="120000"/i);
  assert.match(html, /data-signal-next/i);
  assert.match(html, /class="composition-desk"[^>]+data-signal-stage/i);
  assert.match(html, /class="desk-mark"[^>]+data-signal-next/i);
  assert.match(html, /Press the mark to reshuffle/i);
  assert.match(html, /State[\s\S]*In development[\s\S]*Authorship[\s\S]*House \+ future guests[\s\S]*Availability[\s\S]*Nothing for sale/i);
  assert.match(html, /data-signal-pause[^>]+aria-pressed="false"/i);
  assert.match(html, /Internal measurements, construction specifications, production stages, and factory information remain private/i);
  assert.match(script, /window\.setTimeout/);
  assert.match(script, /120000/);
  assert.match(script, /prefers-reduced-motion/);
  assert.match(script, /visibilitychange/);
  assert.match(script, /shuffle/);
  assert.match(script, /Interest stays an interest/i);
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
      feeling: 'quiet',
      movement: 'fold',
      material: 'cotton',
      consent: 'yes',
    }),
  });
  const response = await onRequestPost({ request, env: { INTEREST_DB: database } });

  assert.equal(response.status, 200);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].values[1], 'person@example.com');
});
