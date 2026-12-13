# Player avatars: implementation and release plan

Status: implemented locally; device acceptance and release are pending.

## Player experience

All 18 Luxembourg-inspired avatars are available immediately and work offline.
In Setup, tap a player's portrait or name, preview a character and its short
description, then choose **Use avatar**. Cancel and Android back discard the
preview. Multiple players may choose the same character; names remain visible.
New players receive defaults without an extra setup step.

Portraits follow players through role handoff, speaking order, role inspection,
voting, elimination, final guess, results and rankings. They are cosmetic:
selection and default assignment never depend on secret roles.

The collection includes Roude Léiw, Melusina, Renert, Kropemann, Siegfried,
Ermesinde, Jang de Blannen, Henry VII, Charlotte, Dikrecher Iesel, Maus Ketti,
the Hämmelsmarsch ram, Charles IV, Sigismund, Yolande of Vianden, Michel Rodange,
Kleeschen and Boxemännchen. Historical portraits are imaginative illustrations,
not documentary likenesses.

## Role portraits

The approved hooded lion Munkeler, female Sheriff and Jester appear in role
reveals, private role review/inspection, special-role setup, tutorial, final guess
and relevant results. Civilian symbolism and generic card backs remain intact.
Role portraits never replace cosmetic player choices on public player lists.
The reveal screen unmounts secret portraits on handoff and app backgrounding.

`src/components/RolePortrait.js` shares the artwork across these screens.
Approved originals live in `assets/roles/`; `node scripts/prepare-roles.cjs`
exports transparent 384px runtime copies (approximately 0.58 MiB total).
Validation: all 285 tests pass, including portrait privacy checks for all three
roles on reveal, backgrounding and handoff. Android and iOS exports pass and
bundle all three runtime portraits. Physical-device visual acceptance is pending.

Only runtime copies are imported by the app. These three roles are separate
from the 18 selectable cosmetic avatars.

## Implementation

| Area | Files and behaviour |
| --- | --- |
| Catalogue | `src/data/avatars.js`: stable IDs, static asset imports, names, descriptions and fallback helpers |
| Artwork | `assets/avatars/*.png`: preserved approved originals; `runtime/*.png`: 256 × 256 transparent copies referenced by the app |
| Selection | `AvatarPicker.js`: scrollable two/three-column modal, selection state, translated description, explicit save/cancel |
| Rendering | `PlayerAvatar.js`: decorative portrait with neutral framing; `GamePlayerAvatar` subscribes to the player's selection |
| Persistence | `gameStore.playerAvatars`: map keyed by trimmed, NFC-normalised name, matching the existing scoring identity convention |
| Session records | `sessionStore`: avatar snapshots per match and winning player; rankings retain the last recorded avatar for that session |
| Localisation | Picker controls, character names and descriptions in all seven existing locales |

Player arrays remain strings, so the existing role indices and scores need no
schema replacement. Choices survive reordering, removing/re-adding a name,
restarting and Play Again. Hydration fills missing defaults for old saves.
Unknown avatar IDs fall back safely. Defaults are persisted when setting players,
so adding characters later does not change established choices.

Finished sessions and match snapshots keep their recorded avatars. All-time
rankings use the avatar from the player's most recently recorded match. Old
rankings without an avatar display a name-based default. Clearing app data clears
avatar preferences too.

Identity remains local and name-based, as it was before this feature. Two
different people using the same name on the same device share preferences and
score history. Account profiles and renaming/merging histories are outside this
release.

## Maintaining artwork

Run `node scripts/prepare-avatars.cjs` after adding or replacing original artwork.
It uses the Expo image tooling already in the lockfile, writes runtime copies,
and leaves originals untouched. Commit the runtime copies alongside the catalogue.
The 18 runtime PNGs total approximately 1.68 MiB; only those copies are imported.
The original review gallery remains at `assets/avatars/gallery.html`.

Do not rename published avatar IDs. Add names and descriptions to all locale
files and check the new asset on light/dark surroundings and at small sizes.

## Verification

Local checks passed: 282 tests across 25 Jest suites, the release-script checks,
Expo configuration validation, and separate Android and iOS exports. Both exports
contain all 18 runtime portraits and no full-size avatar originals. The runtime
PNGs were checked for 256 × 256 dimensions and real transparency.
Real-device acceptance has not yet been performed.

Automated coverage includes:

- Save, reopen, cancel and selection semantics in Setup and the picker.
- Persistence, legacy hydration, invalid IDs, normalised names and clearing data.
- Player removal/reordering, duplicate choices and repeated matches.
- Handoff portraits without exposing the next player's role or secret word.
- Result snapshots during Play Again and preserved historical session avatars.
- Complete translation keys for all 18 characters in all seven languages.

Before release, run the existing checks:

```sh
npm test -- --ci --runInBand
node --test scripts/release.test.cjs
npx expo config --type public
npx expo export --platform android --output-dir dist-ci/avatars-android
npx expo export --platform ios --output-dir dist-ci/avatars-ios
```

Web export currently fails in the existing native Google Mobile Ads import.
This feature targets the Android and iOS app; web compatibility is separate work.

## Remaining release steps

1. Review the picker on a real Android phone and iPhone: scroll through all 18,
   select/cancel, reopen, rotate, increase text size, and use TalkBack/VoiceOver.
2. Upgrade a testing installation with existing players and scores. Confirm they
   remain intact, then choose avatars, restart in airplane mode, and play a full
   match including voting, final guess and standings.
3. Check small-screen layouts, long names and translated copy, especially
   Luxembourgish wording. Capture updated store screenshots from the actual app.
4. Finalise the release version (suggested feature release: 1.2.0), synchronise
   `app.json`, `package.json` and the lockfile root, and merge after CI passes.
5. Follow [CI/CD](CI-CD.md): push the matching version tag to build and upload to
   TestFlight and Play internal testing, then complete device acceptance.
6. Use the same tested source tag for the production workflow. The existing
   pipeline makes fresh production builds; verify those final builds and
   complete the store review/release steps described in CI/CD.

No version bump, tag, upload or production deployment is part of the local
implementation step.

## Draft release notes

Choose your character! Pick from 18 avatars inspired by Luxembourg's legends,
history and traditions, including Melusina, the Roude Léiw and Renert. Your choice
stays with you throughout the game and appears in your session rankings.
All avatars are available offline, with names and descriptions in seven languages.

## How to Play update

The eight-step tutorial now shows three cosmetic avatar examples with selection
and private handoff guidance, larger special-role portraits, and four illustrated
win-condition cards. The civilian card explains the Munkeler’s final guess.
All seven languages include the new guidance. Off-screen slides are hidden from
accessibility, and Next/Back update the active page directly as well as scrolling.
Validation: 294 tests pass, including tutorial navigation, completion, active-slide
accessibility and translation coverage. Device visual acceptance remains pending.

## Avatar motion

`PortraitMotion` adds a 280ms selection pop, 260ms tutorial entrance and a
single 380ms winner bounce after the results header appears. Tutorial entrances
run when their slide becomes active; inactive slides reset and cancel motion.
Animations use the system Reduce Motion setting and never loop. They are only
applied in the picker, tutorial and results, not secret reveals or handoffs.

Device review: select several avatars quickly, revisit tutorial slides by swipe
and buttons, check each winner outcome, and repeat with Reduce Motion enabled.
Confirm text stays readable and avatar motion feels subtle on a small screen.

## Expo web preview

Expo web now uses platform-specific ad adapters: no banner or consent SDK is
loaded, and rewarded ads never grant a reward on web. Android/iOS still use
existing native implementations. Babel transforms web `import.meta` references
so Zustand loads in Metro's browser bundle.

Verified in Chromium at 393 × 852 CSS pixels: home, avatar tutorial and Munkeler
role tutorial, including Next navigation and no horizontal document overflow.
All 294 tests pass. This is browser layout validation, not native iOS validation.

## App opening animation

The root layout displays a launch overlay with the lion Munkeler, Melusina and
Renert. Its 1.2-second intro runs alongside startup, then fades out over 250ms
once the app is ready. Longer startup shows a translated loading indicator.
The existing startup fallback remains unchanged. Navigation and returning from
background do not reset launch completion. Reduced Motion skips the animation
and minimum wait, with static artwork/text while readiness is pending.

The home/navigation tree mounts beneath the overlay for the fade; its accessibility
content stays hidden until the overlay finishes. Artwork is bundled and decorative.
Tests cover fast and delayed readiness, reduced motion and timer cleanup.
Browser verification at 393 × 852 confirmed the launch, transition to home,
no replay on tutorial navigation and reduced-motion completion with no page errors.
Android and iOS exports pass. Native device visual review remains pending.
