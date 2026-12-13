# Website agent prompt: The Munkeler by PearLabs

Prepared 9 December 2026. You can give this entire document to the agent responsible for pearlabs.lu. The accompanying ZIP contains reference screenshots and approved artwork.

## Your task

Build a complete, polished public section for **The Munkeler** inside the existing **PearLabs** website. It must explain the game, lead visitors to its existing store listings, provide accurate help, and host a game-specific privacy notice. Integrate with the current website architecture, branding, navigation, localization and metadata conventions. Prepare a working preview and a deployment handoff; do not assume this prompt alone authorizes production publication.

Read the website repository's AGENTS.md and applicable project instructions before implementation. Its Next.js version has local framework documentation that AGENTS.md requires consulting. Inspect the existing implementation rather than rebuilding the website shell.

## Confirmed identity and ownership

- Product: **The Munkeler**. “Imposter Hunt” is the old name and repository slug, not the public product title.
- Public credit: **The Munkeler by PearLabs** / **A game by PearLabs**.
- Company: **PearLabs, S.à r.l.-S**.
- Address: **63 Rue Joseph Philippart, L-4845 Rodange, Luxembourg**.
- RCS: **B310390**. VAT: **LU37847143**. Establishment authorisation: **N° 10197830 / 0**.
- Company website: https://pearlabs.lu
- Support and privacy contact: **contact@pearlabs.lu**.
- Source of company facts: website `src/config/legal.ts`. Reuse its constants; if they change, reconcile rather than maintaining a conflicting copy.
- **The owner has confirmed that both stores already list PearLabs. No store ownership transfer is required.**
- Keep existing app identifiers and store listings. Do not rename bundle IDs, EAS projects, storage keys or repository paths for branding.

## Locations and sources

On the shared workspace:

- Website: `/home/pearlabsnode1/pearlabs/pearlabs/pearlabs-web`
- Game: `/home/pearlabsnode1/pearlabs/mobile/imposter-hunt`
- Game repository: https://github.com/Davidpereira2803/imposter-hunt
- Current public documentation: https://pearlabs.dev/imposter-hunt/
- Legacy documentation: https://davidpereira2803.github.io/imposter-hunt/
- App Store: https://apps.apple.com/us/app/the-munkeler-imposter-hunt/id6759270928
- Google Play: https://play.google.com/store/apps/details?id=com.davidpereira2803.imposterhunt

Verify the store links and current availability before publishing download claims. Do not invent ratings, review counts, downloads, prices, age ratings or supported OS versions.

The local app config says **1.1.2**. The avatar, role portrait and opening-animation work is local release work; it has not been confirmed live in the stores. Coordinate publication with the app release, or clearly label unreleased features. Do not present the local version as the confirmed currently downloadable version.

## Pages and routes

Recommended routes, to be adapted only if the existing website has a stronger convention:

1. `/{lang}/games/the-munkeler` — product/download page.
2. `/{lang}/games/the-munkeler/help` — how to play, roles, FAQ, support.
3. `/{lang}/games/the-munkeler/privacy` — game-specific privacy notice.

The website currently supports **fr, en, de, lb**. The app supports **en, fr, de, lu, pt, es, it**. Map app `lu` to website `lb` where needed. Translate all new public UI into the website's supported locales; do not create seven website locales simply because the app has seven languages. Preserve the active language when moving between these pages.

Provide a stable unlocalized entry path using the site's existing locale-routing behavior. Add product discovery from the portfolio and a suitable existing navigation/footer location. Include new routes in the sitemap, with correct canonical and language-alternate metadata. Do not create a second website header, footer or cookie-consent system.

## Product page content and design

Use the company site's layout, typography, spacing and genuine PearLabs logo assets. Within the product section preserve The Munkeler's identity and approved artwork.

Suggested English hero:

> **Find the imposter.**
>
> A party game for three or more players, played together on one phone. Give clues, spot suspicious answers, and decide who is hiding the truth.
>
> **The Munkeler by PearLabs**

Use App Store and Google Play download buttons as the primary actions; “How to play” as a secondary action. Keep store badges compliant with their official usage guidance. Do not use fabricated reviews, urgency or testimonials.

Suggested page sequence:

1. Hero with an actual game screenshot inside a phone frame and both download actions.
2. Three concise steps: pass the phone privately, discuss the word, choose whom to eliminate.
3. A connected screenshot story: discussion → voting → final guess → result.
4. Luxembourg-inspired characters: cosmetic avatar choices, with selected examples.
5. Optional Sheriff and Jester roles, briefly explained with their approved portraits.
6. Practical facts: 3+ players, one shared device, no account, core gameplay offline, seven app languages.
7. FAQ preview, support link and repeated download actions.

Owner's explicit preferences:

- Simple, direct copy; short headings and little text.
- One text color per heading. No two-tone headline words.
- Avoid generic AI-looking styling, decorative dots, excessive mini-labels and vague slogans such as “Your friends, your secret identity.”
- Sections/images should work as one coherent story, rather than unrelated promotional tiles.
- Use real screenshots in recognizable phone frames: iPhone for iOS, Android for Android. Never put Android UI into an iPhone frame or vice versa.
- Do not generate replacement avatars or alter the approved character designs.

Approved marketing colors: burgundy `#A32E46`, dark `#211920`, cream text. App palette: background `#100E12`, panel `#1C191F`, text `#F8F1E8`, primary `#BE334B`. Use these as product accents within the PearLabs website, not as instructions to recolor the whole company site.

## Accurate gameplay and help content

Use these facts, checked against the current local game code:

- The game is local pass-and-play on one shared device; no account or online multiplayer lobby is required.
- Minimum **3 players**. Do not advertise a fixed maximum of 10 or 12: the setup currently does not enforce either.
- Players enter names and choose cosmetic avatars, select a topic, and can configure optional roles.
- Each player privately views their role. Civilians know the secret word; the Munkeler/imposter does **not** receive it. They do not receive a different word.
- Players discuss and give clues without saying the secret word outright.
- The group decides whom to eliminate, then selects that player in the app. Do not describe a built-in ballot tally, tie handling or automatic revoting.
- If a civilian is eliminated and the game is not over, another round follows.
- If the imposter survives until only two players remain, the imposter wins.
- When the imposter is eliminated, they get a final chance to guess the word: a correct guess wins for the imposter; an incorrect or skipped guess gives civilians the win. Do not say a failed final guess resumes the game.
- **Sheriff**: on the civilian team; can privately inspect one player's role once per game. Wins with civilians.
- **Jester**: wins if eliminated. This takes precedence over the normal elimination outcome.
- Optional Sheriff and Jester roles are available for groups of **4+ players**.
- Cosmetic player avatars do not determine or reveal secret roles. The hooded lion imposter portrait is role artwork, distinct from the cosmetic Roude Léiw avatar.
- Core play works offline. Optional AI topic generation and advertising require online services.
- Settings provides language selection, tutorial access, privacy/ad controls, game-data clearing and PearLabs contact.
- Do not promise that game-data clearing deletes every independent preference/cache/history without auditing all stores.

Help page should include setup, private phone handoff, discussion, elimination, win conditions, role cards, avatars, offline/AI distinction, language options and support. Add stable section anchors for migration links. Use the actual interface labels in each locale.

If a detail conflicts with newer code, inspect `src/store/gameStore.js`, `app/setup.js`, `app/role.js`, `app/round.js`, `app/vote.js`, `app/imposter-guess.js`, `app/results.js` and `src/locales/*.json`. These take precedence over old public docs. Avoid publishing AI usage quotas, scoring formulas or detailed timer behavior without verifying them.

## Approved assets

Paths below are relative to the game repository:

- `assets/icon.png`: current application icon.
- `assets/avatars/runtime/*.png`: optimized cosmetic artwork.
- `assets/avatars/*.png`: larger source illustrations.
- `assets/roles/runtime/{imposter,sheriff,jester}.png`: optimized role portraits.
- `assets/roles/{imposter,sheriff,jester}.png`: larger source portraits.
- `src/data/avatars.js`: stable avatar IDs and baseline descriptions.
- `src/locales/*.json`: approved localized names/descriptions. Historical names vary by language; do not mechanically translate all folklore names.
- `dist-ci/store-marketing-sources/`: real web-rendered app screenshot sources, per device format.
- `dist-ci/store-marketing-en/`: approved composed marketing images, overview images, manifest and upload guide.
- `dist-ci/the-munkeler-store-artwork-en.zip`: complete store artwork package.
- `dist-ci/launch-preview/opening.png` and `opening.webm`: opening-animation references, if available.

The accompanying handoff ZIP includes icon, optimized avatars/roles, eight iPhone and eight Android source screenshots, approved overview images, and source reference files. Additional large-format assets remain at the paths above. Copy selected assets into the website's own public assets; do not depend on filesystem paths or hotlinks to uncommitted GitHub files.

Screenshot sequence: `01-secret-role`, `02-discussion`, `03-voting`, `04-avatars`, `05-private-role`, `06-special-roles`, `07-final-guess`, `08-results`.

These screenshots were captured from Expo web at device-sized viewports, not from native hardware. Preserve that provenance. They contain fictional sample players. Check native-release parity before presenting them as final store-release imagery. For other website languages, capture genuine translated UI if feasible; otherwise clearly keep screenshots as English examples, rather than claiming localized UI screenshots.

Cosmetic catalogue (18): Roude Léiw, Melusina, Renert, Kropemann, Count Siegfried, Countess Ermesinde, Jang de Blannen, Henry VII, Grand Duchess Charlotte, Dikrecher Iesel, Maus Ketti, Hämmelsmarsch ram, Charles IV, Sigismund, Yolande of Vianden, Michel Rodange, Kleeschen and Boxemännchen.

Use “inspired by Luxembourg's history and legends.” Do not imply official endorsement or call all historical figures “kings of Luxembourg.”

## Privacy: implement the page, verify the content

Use the company legal configuration for publisher/contact facts. The game's current `docs/Privacy.md` has had company attribution corrected, but **is not a fully audited privacy policy**. The website's general privacy policy is not a substitute for the mobile game's notice.

Prepare the game-specific page and reconcile its content with actual production behavior and store disclosures. The website agent must inspect available evidence, record unresolved facts, and avoid inventing legal assurances.

Known facts:

- Core game state is stored locally using AsyncStorage; it is **not encrypted by the app**.
- Player names, avatar choices and scores can persist locally; do not say names exist only for the current round.
- Optional AI generation sends the user's prompt to a backend. Results can be cached locally. Do not claim prompts never leave the device or are never logged without backend evidence.
- Native app advertising uses Google AdMob and consent controls. Advertising can involve device identifiers, IP addresses and interaction data. Web preview behavior differs from native advertising behavior.
- No account is needed for core play.

Verify before marking the notice ready to publish:

- Actual AI processor(s), backend access logs, retention, recipients, processing locations and any international-transfer arrangements.
- Actual ad SDK configuration and consent behavior, including personalized/non-personalized choices.
- Data categories, purposes, applicable lawful bases, retention and deletion options.
- Store privacy/data-safety declarations and intended audience/age configuration.
- Permissions in the final native build: app config includes audio-related Android permissions, so do not simply copy old blanket claims about microphone access.
- Applicable rights/contact and complaint information, using company legal conventions.

Do not invent “COPPA compliant”, “suitable for all ages”, “no personal data collected”, or “uninstall permanently deletes everything” claims. If evidence is unavailable, supply a clearly marked review draft and a precise list of missing facts instead of publishing an unsupported final notice. Display a truthful document date and follow the website's legal archive/versioning conventions where applicable.

## Old documentation and migration

The existing public docs have outdated content and broken screenshot references. Do not copy them wholesale. Known issues include old product naming, the wrong “different word” description, fictional revote rules, arbitrary player limits, conflicting iOS availability statements and old release labels.

`portfolio/project.json` in the game repository is stale and contains a malformed description. Do not import it unmodified. Replace any company-site portfolio entry based on it with accurate The Munkeler content; preserve old inbound links with redirects if changing slugs.

Prepare a migration map:

| Old documentation path | New destination |
| --- | --- |
| `/imposter-hunt/` | localized game product page |
| `/imposter-hunt/HowToPlay` | help page |
| `/imposter-hunt/FAQ` | help FAQ section |
| `/imposter-hunt/Strategy-Guide` | help strategy section, with useful retained guidance |
| `/imposter-hunt/Features` | product features section |
| `/imposter-hunt/Screenshots` | product screenshots section |
| `/imposter-hunt/Privacy` | game-specific privacy page |
| `/imposter-hunt/Changelog` | retained release history or an explicit replacement release-history section |

Create all target anchors and retain useful content before redirecting. Handle actual legacy trailing-slash/HTML variants found in use. A Next.js redirect on pearlabs.lu cannot redirect traffic served by pearlabs.dev or github.io: the old hosting configuration/pages must also be updated by their owner. Prepare those instructions separately. GitHub Pages fallback redirect documents should include a visible destination link.

Order: preview → validate → publish company pages → verify live HTTPS URLs → update old-host redirects and app/store links. Keep existing privacy links valid throughout. App link changes should point to verified live URLs, not proposed routes.

The app agent will update `app/settings.js`, package homepage and game-side metadata after the live destinations are confirmed. Store marketing/support/privacy URL changes are separate from store publisher ownership, which is already correct.

## Acceptance criteria and handoff

- All three page types work in the four existing website locales with coherent navigation and metadata.
- Product page makes the shared-device game and download actions clear immediately.
- Existing company site design and accessibility conventions are respected.
- Images are optimized, responsive and given appropriate alt text; no broken assets or layout shifts from missing dimensions.
- Phone frames match their screenshots. Galleries support keyboard/touch use, have readable captions, and do not require autoplay to understand the page.
- Any animation respects reduced motion. Check narrow phones, desktop and tablet layouts; no horizontal overflow.
- Company email, store links, help anchors and privacy link work.
- Check the complete user journey: company portfolio → game page → help/privacy → store link.
- Run the website's required lint/type/build checks and appropriate tests; report results and any existing unrelated failures accurately.
- Provide preview URLs/screenshots, files changed, final route map, unresolved privacy/release facts, and exact publication/redirect steps.
- Clearly distinguish built locally, previewed, published and verified live. Do not claim a production migration is complete until both new URLs and old-link behavior are verified.

Proceed with implementation using the confirmed facts above. Ask only for information that cannot be found in the repositories or connected production evidence and genuinely blocks a correct result. Continue independent page/design work while resolving those questions.
