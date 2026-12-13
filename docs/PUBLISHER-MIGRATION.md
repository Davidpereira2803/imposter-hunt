# PearLabs publisher and hosting migration

Prepared December 9, 2026. Changes are local; no publication has occurred.

## Publisher

The Munkeler by PearLabs. Provider: PearLabs, S.à r.l.-S, Luxembourg.
Support: contact@pearlabs.lu. Company website: https://pearlabs.lu.
Company details were checked against the company website repository's
`src/config/legal.ts`. Preserve the game's name, artwork and visual identity.

## Recommended destination

Use the existing Next.js company website, with its shared header and footer:

- `/{lang}/games/the-munkeler`: product page, real screenshots, store buttons.
- `/{lang}/games/the-munkeler/help`: rules, roles, avatars, FAQ and support.
- `/{lang}/games/the-munkeler/privacy`: game-specific privacy notice.

These are proposed routes, not published URLs. Follow the company site's
existing locale list; do not imply that every app language has a website translation.
The company's general website privacy notice does not replace the game notice.
Keep technical development documentation in this repository.

## Publication order

1. Implement and preview the three pages in the company website repository.
   Reuse approved screenshots and link the existing store listings. Verify actual
   store availability before using “available now” copy.
2. Reconcile the game privacy notice with production AI processing, providers,
   retention, advertising and current store data disclosures. The provider update
   is complete; the wider privacy review is still required.
3. Check mobile layouts, navigation, accessibility, links and metadata. Add the
   published routes to the company sitemap and link from the portfolio.
4. Publish the company site and verify all destinations over HTTPS.
5. Update the app privacy URL, package homepage, portfolio/project.json and store
   support/marketing/privacy URLs to the verified destinations.
6. Redirect each old GitHub Pages document to its corresponding new page;
   retain a readable fallback link. Preserve old links for installed app versions.
7. Release the app update after verifying its policy and support links.

## Store ownership

The owner confirmed on December 9, 2026 that both stores already list PearLabs.
No store ownership transfer is needed. Update marketing/support/privacy URLs only
after the company pages are live. Preserve existing app identifiers and listings.

Full website-agent instructions: [Website handoff](PEARLABS-WEBSITE-HANDOFF.md).

## Current limitations

The company website has been inspected but not modified or deployed in this
change. Existing documentation remains on https://pearlabs.dev/imposter-hunt/.
The documentation audit also identified missing screenshot assets and stale rules
and release notes; reconcile these when preparing the replacement help pages.
