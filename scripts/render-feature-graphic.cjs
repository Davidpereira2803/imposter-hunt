// Use approved artwork and typography to compose the required Google Play graphic.
const fs = require('node:fs/promises');
const path = require('node:path');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const { imageSize } = require('image-size');
(async()=>{
 const root=path.resolve(__dirname,'..'), out=path.join(root,'dist-ci/release-1.1.3/google');
 await fs.mkdir(out,{recursive:true});
 const html=path.join(out,'feature-render.html');
 await fs.writeFile(html,`<!doctype html><html lang="en"><meta charset="utf-8"><style>*{box-sizing:border-box}body{margin:0;width:1024px;height:500px;overflow:hidden;background:#211920;color:#f8f1e8;font-family:'DejaVu Sans',sans-serif}.accent{position:absolute;background:#a32e46;left:650px;top:-150px;width:620px;height:800px;border-radius:50%}main{position:absolute;left:64px;top:118px;width:560px}h1{font-size:60px;line-height:1.04;letter-spacing:-2px;margin:0 0 24px}p{font-size:25px;line-height:1.3;margin:0}.credit{margin-top:42px;font-size:18px}img{position:absolute;object-fit:contain;border-radius:50%;filter:drop-shadow(0 10px 20px #0005)}.left{width:205px;height:205px;left:624px;top:235px;transform:rotate(-8deg)}.right{width:195px;height:195px;left:815px;top:246px;transform:rotate(8deg)}.lion{width:280px;height:280px;left:700px;top:55px}</style><div class="accent"></div><main><h1>The Munkeler</h1><p>One phone.<br>Find the imposter.</p><p class="credit">A game by PearLabs</p></main><img class="left" src="file://${root}/assets/avatars/runtime/melusina.png"><img class="right" src="file://${root}/assets/avatars/runtime/renert.png"><img class="lion" src="file://${root}/assets/roles/runtime/imposter.png"></html>`);
 const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{})});
 try {
  const page=await browser.newPage({viewport:{width:1024,height:500},deviceScaleFactor:1});
  await page.goto('file://'+html);await page.evaluate(()=>Promise.all([document.fonts.ready,...Array.from(document.images).map(i=>i.decode())]));
  const file=path.join(out,'feature-graphic.jpg');await page.screenshot({path:file,type:'jpeg',quality:96});
  const size=imageSize(await fs.readFile(file));if(size.width!==1024||size.height!==500)throw Error('Incorrect feature graphic dimensions');
  console.log(file);
 } finally {await browser.close();await fs.unlink(html)}
})().catch(e=>{console.error(e);process.exitCode=1});
