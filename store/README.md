# The Munkeler 1.1.3 store release

Prepared 13 December 2026 for PearLabs. Both stores already list PearLabs.
The App Store currently distributes 1.1.2; this candidate is 1.1.3.

## Build and assemble

```sh
node scripts/prepare-store-package.cjs
# Use PLAYWRIGHT_MODULE/CHROMIUM_PATH when Playwright is installed elsewhere.
node scripts/render-feature-graphic.cjs
```

Output: `dist-ci/release-1.1.3/`. Artwork inputs remain in
`dist-ci/store-marketing-en/`. This folder is ignored by Git; the downloadable
release ZIP contains the resulting artwork, manifest and copy.

English primary listing text is in `metadata/en-US/listing.json`. Existing other
store localizations should be retained, not replaced with English. The app itself
supports seven languages. Adding translated store screenshots is a separate task;
the prepared screenshots show the actual English interface.

## Upload map

| Store field | Package path |
| --- | --- |
| Apple name/subtitle/description/keywords/promotional text/What's New | `apple/metadata/en-US/*.txt` |
| Apple medium Dynamic Island screenshots | `apple/screenshots/iphone-medium/` (1179 × 2556, 8 JPGs) |
| Apple large Dynamic Island screenshots | `apple/screenshots/iphone-large/` (1320 × 2868, 8 JPGs) |
| Apple iPad 13-inch screenshots | `apple/screenshots/ipad-13/` (2064 × 2752, 8 JPGs) |
| Google title/short and full descriptions/What's New | `google/metadata/en-US/*.txt` |
| Google phone screenshots | `google/screenshots/phone/` (1080 × 1920, 8 JPGs) |
| Google Play icon | `google/icon.png` (512 × 512) |
| Google feature graphic | `google/feature-graphic.jpg` (1024 × 500) |
| Review instructions | `review-notes.txt` |

Upload screenshots in numbered filename order; the connected background follows
this order. Do not upload contact sheets or manifests as screenshots. Image hashes,
dimensions and sizes are in manifest.json. Store copy length limits are checked
when assembling the package. English copy does not promise fabricated ratings,
prices, maximum player counts or online multiplayer.

These are approved marketing compositions of actual Expo web captures with
platform-style frames. Compare them with the native candidate before submission,
particularly safe areas, font rendering and ads. They are not native captures.

## Build configuration and verified checks

- App/package/lockfile versions agree on 1.1.3. EAS increments native build counters.
- Production iOS image is pinned to Xcode 26.0, meeting Apple's current minimum.
- Android build properties explicitly compile and target API 36.
- Existing bundle/package ID: `com.davidpereira2803.imposterhunt` (preserved).
- GitHub production credential readiness passed on 13 December 2026.
- 287 Jest tests and 5 release-script tests passed.
- Both Android and iOS JavaScript exports passed.
- An authenticated production AI request returned three usable generated words.

The native cloud build remains a separate validation. Do not equate exports,
build completion, upload acceptance, review approval and public availability.

## Release configuration update — 13 December 2026

The owner supplied the production iOS AdMob app ID
`ca-app-pub-5142881516526777~4143215591`; it now replaces Google's sample ID.
The owner requested the new company addresses while deploying them:

- Product: https://pearlabs.lu/en/games/the-munkeler
- Support: https://pearlabs.lu/en/games/the-munkeler/help
- Privacy: https://pearlabs.lu/en/games/the-munkeler/privacy

The app privacy link, package homepage, portfolio metadata and store copy use
these addresses. All three returned HTTP 200 on December 13, 2026 after the
owner's deployment. The live privacy page still explicitly says **“Review draft
— not yet effective”** and lists production facts awaiting confirmation. The
website agent must finalize that notice before public store review. Do not remove
its draft label without resolving the underlying facts.

Android build 22 predates the new privacy link. It must not be submitted as the
final candidate. Fresh Android and iOS builds are required for this source.

Store review contact and age/privacy declarations must retain verified existing
values and be reconciled with production behavior. Do not invent contact phone
numbers, age ratings, retention or AI processor assurances to pass a form.

The owner's gameplay test was the web preview. Native candidate/device checks
remain unverified. TestFlight/Play internal distribution can provide these checks
without representing a test upload as a public release.

## Submission behavior

Existing `release.yml` tags upload builds to TestFlight and Play internal testing.
Production Android submissions target production; iOS preparation selects manual
review submission/release. Do not push a release tag until its intended source is
committed and the release configuration is complete. Do not upload a fresh build
and imply it is the same tested binary. Use exact build IDs when submitting.

This task authorizes preparing and deploying the update. The blockers above are
missing facts and verification, not a request for duplicate publication permission.
Resume submission as soon as the facts and native checks are resolved.

## Official requirements checked 13 December 2026

- Apple screenshot sizes: https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications/
- Apple SDK minimum: https://developer.apple.com/support/upcoming-requirements/requirement-20260428a
- Google assets and descriptions: https://support.google.com/googleplay/android-developer/answer/9866151?hl=en
- Google target API: https://support.google.com/googleplay/android-developer/answer/11926878?hl=en
- EAS build image: https://docs.expo.dev/build-reference/infrastructure/
