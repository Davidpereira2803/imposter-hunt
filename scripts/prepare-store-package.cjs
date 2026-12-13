// Assemble upload-ready listings and validated approved artwork without credentials.
const fs = require('node:fs/promises');
const path = require('node:path');
const crypto = require('node:crypto');
const { imageSize } = require('image-size');
const { generateImageAsync } = require('@expo/image-utils');
const root = path.resolve(__dirname, '..');
const out = path.join(root, 'dist-ci/release-1.1.3');
const version = require('../app.json').expo.version;
const listing = require('../store/metadata/en-US/listing.json');
function limit(text, max, name) {
  if (!text?.trim() || Array.from(text).length > max) throw Error(`${name} must contain 1–${max} characters`);
}
async function main() {
  if (version !== '1.1.3' || require('../package.json').version !== version || require('../package-lock.json').version !== version) throw Error('Release versions must agree');
  const a = listing.apple, g = listing.google;
  for (const [field, max] of Object.entries({name:30,subtitle:30,promotional_text:170,keywords:100,description:4000,release_notes:4000})) limit(a[field],max,'Apple '+field);
  for (const [field, max] of Object.entries({title:30,short_description:80,full_description:4000,release_notes:500})) limit(g[field],max,'Google '+field);
  await fs.mkdir(out, {recursive:true});
  const apple = path.join(out,'apple/metadata/en-US'), google = path.join(out,'google/metadata/en-US');
  await fs.mkdir(apple,{recursive:true}); await fs.mkdir(google,{recursive:true});
  for (const [key,value] of Object.entries(a)) await fs.writeFile(path.join(apple,key+'.txt'),value+'\n');
  for (const [key,value] of Object.entries(g)) await fs.writeFile(path.join(google,key+'.txt'),value+'\n');
  await fs.copyFile(path.join(root,'store/review-notes.txt'),path.join(out,'review-notes.txt'));
  await fs.copyFile(path.join(root,'store/README.md'),path.join(out,'UPLOAD-GUIDE.md'));
  await fs.copyFile(path.join(root,'store/metadata/en-US/listing.json'),path.join(out,'listing.json'));
  const formats = [
    ['apple-iphone-medium',1179,2556,'apple/screenshots/iphone-medium'],
    ['apple-iphone-large',1320,2868,'apple/screenshots/iphone-large'],
    ['apple-ipad-13',2064,2752,'apple/screenshots/ipad-13'],
    ['google-play-phone',1080,1920,'google/screenshots/phone'],
  ];
  const manifest = {version,locale:'en-US',created:new Date().toISOString(),provenance:'Approved artwork frames around real Expo web captures. Native release comparison still required.',assets:[]};
  for (const [format,width,height,destination] of formats) {
    const source = path.join(root,'dist-ci/store-marketing-en',format);
    const files = (await fs.readdir(source)).filter(f=>f.endsWith('.jpg')).sort();
    if(files.length!==8) throw Error('Expected eight screenshots for '+format);
    await fs.mkdir(path.join(out,destination),{recursive:true});
    for (const file of files) {
      const buffer = await fs.readFile(path.join(source,file)); const size=imageSize(buffer);
      if(size.width!==width||size.height!==height||buffer.length>8*1024*1024||size.type!=='jpg')throw Error('Invalid screenshot '+file);
      await fs.writeFile(path.join(out,destination,file),buffer);
      manifest.assets.push({file:`${destination}/${file}`,width,height,bytes:buffer.length,sha256:crypto.createHash('sha256').update(buffer).digest('hex')});
    }
  }
  const {source} = await generateImageAsync({projectRoot:root},{src:path.join(root,'assets/icon.png'),width:512,height:512,resizeMode:'cover',removeTransparency:false});
  if(source.length>1024*1024)throw Error('Google icon exceeds 1 MiB');
  await fs.writeFile(path.join(out,'google/icon.png'),source);
  await fs.writeFile(path.join(out,'manifest.json'),JSON.stringify(manifest,null,2)+'\n');
  console.log(`Validated store text lengths and ${manifest.assets.length} screenshots; assembled ${out}`);
}
main().catch(e=>{console.error(e.message);process.exitCode=1;});
