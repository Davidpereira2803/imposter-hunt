// Actual app captures with fictional local demo data; never touches real players.
// Start Expo web first. PLAYWRIGHT_MODULE and CHROMIUM_PATH may point to local tools.
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const fs = require('node:fs/promises');
const path = require('node:path');
const origin = process.env.SCREENSHOT_URL || 'http://127.0.0.1:8086';
const output = path.resolve('dist-ci/store-marketing-sources');
const formats = [
  { name: 'apple-iphone-medium', width: 393, height: 852, scale: 3 },
  { name: 'apple-iphone-large', width: 440, height: 956, scale: 3 },
  { name: 'apple-ipad-13', width: 1032, height: 1376, scale: 2 },
  { name: 'google-play-phone', width: 432, height: 768, scale: 2.5 },
];
const fixture = {
  players: ['Alex', 'Emma', 'Noah', 'Léa'],
  playerAvatars: { Alex: 'renert', Emma: 'melusina', Noah: 'roude-leiw', 'Léa': 'charlotte' },
  topicKey: 'Food', secretWord: 'Chocolate', matchId: 'listing-demo', imposterIndex: 0,
  alive: [true, true, true, true], round: 1,
  roles: ['imposter', 'sheriff', 'civilian', 'jester'],
  enableSheriff: true, enableJester: true, sheriffUsedAbility: false,
};
const captions = {
  '01-secret-role': 'Discover your secret role as the Munkeler and blend in with the group.',
  '02-discussion': 'Take turns giving clues with a shared round timer and player avatars.',
  '03-voting': 'Vote for the player you suspect is the Munkeler.',
  '04-avatars': 'Choose a Luxembourg-inspired player avatar, including Melusina and the red lion.',
  '05-sheriff': 'Learn the Sheriff role and its once-per-game inspection ability.',
  '06-home': 'The Munkeler: a social word deduction game played together on one phone.',
};
(async () => {
  const browser = await chromium.launch({ headless: true, ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}) });
  const manifest = { language: 'en', provenance: 'Actual Expo web captures; compare with native release builds before store submission.', screenshots: [] };
  if (process.env.SCREENSHOT_FORMAT) {
    const previous = JSON.parse(await fs.readFile(path.join(output, 'manifest.json'), 'utf8'));
    manifest.screenshots = previous.screenshots.filter(item => !item.file.startsWith(process.env.SCREENSHOT_FORMAT + '/'));
  }
  try {
    for (const format of formats.filter(item => !process.env.SCREENSHOT_FORMAT || item.name === process.env.SCREENSHOT_FORMAT)) {
      const directory = path.join(output, format.name);
      await fs.mkdir(directory, { recursive: true });
      const context = await browser.newContext({ viewport: { width: format.width, height: format.height }, deviceScaleFactor: format.scale, isMobile: true, hasTouch: true, reducedMotion: 'reduce', locale: 'en-US' });
      await context.addInitScript((state) => {
        localStorage.setItem('imposter-hunt-storage', JSON.stringify({ state, version: 0 }));
        localStorage.setItem('imposter-hunt-language', JSON.stringify({ state: { locale: 'en' }, version: 0 }));
        localStorage.setItem('imposter-hunt-tutorial-seen', 'true');
      }, fixture);
      const page = await context.newPage();
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      const go = async route => { await page.goto(origin + route, {waitUntil:'networkidle'}); };
      const capture = async name => {
        await page.evaluate(() => document.fonts.ready);
        await page.waitForTimeout(500);
        if (errors.length) throw new Error(errors.join('\n'));
        await page.screenshot({path: path.join(directory, name + '.jpg'), type:'jpeg', quality: 95, fullPage:false});
        manifest.screenshots.push({file: `${format.name}/${name}.jpg`, width: format.width * format.scale, height: format.height * format.scale, alt: captions[name]});
        console.log(format.name, name);
      };
      for (const name of ['01-secret-role', '02-discussion', '03-voting', '04-avatars']) {
        await fs.copyFile(path.resolve('dist-ci/store-listing-en', format.name, name + '.jpg'), path.join(directory, name + '.jpg'));
      }
      await go('/role');
      await page.getByText('Reveal Role', {exact:true}).waitFor();
      await capture('05-private-role');
      await go('/setup');
      await page.getByText('Special Roles', {exact:true}).evaluate(el => el.scrollIntoView({block:'center'}));
      await capture('06-special-roles');
      await go('/imposter-guess?source=voted-out');
      await page.getByPlaceholder('Type your guess...').waitFor();
      await page.locator('input').evaluateAll(inputs => inputs.forEach(input => input.blur()));
      await capture('07-final-guess');
      await go('/results?winner=imposter');
      await page.getByText('Chocolate', {exact:true}).waitFor();
      await capture('08-results');
      await context.close();
    }
    await fs.writeFile(path.join(output, 'manifest.json'), JSON.stringify(manifest,null,2));
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
