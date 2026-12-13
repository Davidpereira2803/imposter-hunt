const fs = require('node:fs/promises');
const path = require('node:path');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const { imageSize } = require('image-size');
const out = path.resolve('dist-ci/store-marketing-en');
const sources = path.resolve('dist-ci/store-marketing-sources');
const pages = [
 ['01-secret-role','Find the<br>imposter'],
 ['02-discussion','Play on<br>one phone'],
 ['03-voting','Who do you<br>suspect?'],
 ['04-avatars','Choose your<br>character'],
 ['05-private-role','Keep your<br>role secret'],
 ['06-special-roles','Add a Sheriff<br>or Jester'],
 ['07-final-guess','Make your<br>final guess'],
 ['08-results','See who<br>wins'],
];
const formats = [
 {name:'apple-iphone-medium',width:1179,height:2556,kind:'iphone'},
 {name:'apple-iphone-large',width:1320,height:2868,kind:'iphone'},
 {name:'apple-ipad-13',width:2064,height:2752,kind:'ipad'},
 {name:'google-play-phone',width:1080,height:1920,kind:'android'},
];
function layout(format,index,source) {
 const {width:w,height:h,kind}=format;
 const tablet=kind==='ipad', android=kind==='android';
 const ratio = imageSize(require('node:fs').readFileSync(source));
 const maxWidth = w*(tablet?.78:.77);
 const top = h*.163;
 const inset = w*.014;
 const screenTop=w*(tablet?.025:.065);
 const screenBottom=w*.04;
 const deviceWidth=Math.min(maxWidth,(h*.795-screenTop-screenBottom-2*inset)*ratio.width/ratio.height+2*inset);
 const deviceHeight=(deviceWidth-2*inset)*ratio.height/ratio.width+screenTop+screenBottom+2*inset;
 const round=tablet?65:android?80:128;
 const radius=round*w/1179;
 const angle=tablet?0:[-2,0,2,0,-2,0,2,0][index];
 const wave=`M0 ${h*.407} C${w*.594} ${h*.407} ${w*.763} ${h*.25} ${w*1.315} ${h*.25} S${w*2.29} ${h*.438} ${w*3} ${h*.313} S${w*4.4} ${h*.4} ${w*5} ${h*.25} S${w*6.4} ${h*.45} ${w*8} ${h*.33} L${w*8} ${h} L0 ${h}Z`;
 return `<!doctype html><html lang="en"><meta charset="utf-8"><title>${pages[index][1].replace('<br>',' ')}</title><style>
 *{box-sizing:border-box}html,body{margin:0;width:${w}px;height:${h}px;overflow:hidden}body{font-family:'DejaVu Sans',sans-serif;background:#a32e46;color:#f8f1e8}.panorama{position:absolute;left:${-index*w}px;top:0}h1{position:relative;font-size:${tablet?112:w*.07465}px;line-height:1.13;letter-spacing:-3px;font-weight:700;margin:${h*.0376}px ${w*.06}px 0;text-align:center}.phone{position:absolute;top:${top}px;left:${(w-deviceWidth)/2}px;width:${deviceWidth}px;height:${deviceHeight}px;border-radius:${radius}px;transform:rotate(${angle}deg);background:linear-gradient(100deg,#89858a,#252429 8%,#77747a 48%,#232227 92%,#a09ba0);border:3px solid #9a949a;box-shadow:0 24px 44px #100e124a}.bezel{position:absolute;inset:7px;background:#080809;border-radius:inherit}.screen{position:absolute;inset:${inset}px;border-radius:${radius-inset}px;overflow:hidden;background:#100e12}.screen img{position:absolute;left:0;top:${screenTop}px;width:100%;height:auto}.island{position:absolute;top:${screenTop*.26}px;left:50%;transform:translateX(-50%);background:#030304;width:${tablet?14:android?25:w*.207}px;height:${tablet?14:android?25:w*.034}px;border-radius:40px;z-index:3}.camera{position:absolute;width:18px;height:18px;right:18px;top:10px;border:3px solid #17171b;border-radius:50%;background:#111b2b}.bar{position:absolute;bottom:${screenBottom*.3}px;left:35%;width:30%;height:${tablet?6:8}px;border-radius:8px;background:#f8f1e8}.button{position:absolute;background:#5a565e;width:8px;border:1px solid #a09ba0;border-radius:4px}.power{right:-9px;top:23%;height:7%}.volume{${android?'right':'left'}:-9px;top:37%;height:9%}
 </style><body><svg class="panorama" width="${w*8}" height="${h}" viewBox="0 0 ${w*8} ${h}"><path fill="#211920" d="${wave}"/></svg><h1>${pages[index][1]}</h1><div class="phone"><div class="button power"></div><div class="button volume"></div><div class="bezel"></div><div class="screen"><div class="island">${kind==='iphone'?'<i class="camera"></i>':''}</div><img src="file://${source}"><div class="bar"></div></div></div></body></html>`;
}
(async()=>{
 await fs.mkdir(out,{recursive:true});
 const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{})});
 const page=await browser.newPage({deviceScaleFactor:1});
 const manifest={language:'en',provenance:'Platform-style frames around real Expo web captures. Native release comparison pending.',assets:[]};
 try {
  for(const format of formats){
   const directory=path.join(out,format.name);await fs.mkdir(directory,{recursive:true});
   await page.setViewportSize({width:format.width,height:format.height});
   for(let i=0;i<pages.length;i++){
    const source=path.join(sources,format.name,pages[i][0]+'.jpg');
    const html=layout(format,i,source);
    // File origin permits local source images without a server or external uploads.
    const scratch=path.join(out,'render.html');await fs.writeFile(scratch,html);
    await page.goto('file://'+scratch);
    await page.evaluate(()=>Promise.all(Array.from(document.images).map(img=>img.decode())));
    const file=path.join(directory,pages[i][0]+'.jpg');
    await page.screenshot({path:file,type:'jpeg',quality:95});
    const buffer=await fs.readFile(file);const size=imageSize(buffer);
    if(size.width!==format.width||size.height!==format.height||buffer.length>8*1024*1024)throw Error('Invalid export: '+file);
    manifest.assets.push({file:path.relative(out,file),width:size.width,height:size.height,bytes:buffer.length,heading:pages[i][1].replace('<br>',' ')});
   }
   console.log(format.name+': 8 images validated');
  }
  await fs.writeFile(path.join(out,'manifest.json'),JSON.stringify(manifest,null,2));
  const gallery=`<!doctype html><html lang="en"><meta charset="utf-8"><title>The Munkeler store artwork</title><style>body{margin:24px;background:#211920;color:#f8f1e8;font:16px sans-serif}h1{font-size:28px}h2{font-size:22px;margin-top:32px}.grid{display:grid;grid-template-columns:repeat(4,1fr);gap:14px}img{width:100%;display:block}a{color:inherit;text-decoration:none}small{display:block;margin:8px 0}</style><h1>The Munkeler · Store artwork</h1><p>English · Eight connected pages per store size</p>${formats.map(f=>`<h2>${f.name} · ${f.width} × ${f.height}</h2><div class="grid">${pages.map(([file,title])=>`<a href="${f.name}/${file}.jpg"><img src="${f.name}/${file}.jpg"><small>${title.replace('<br>',' ')}</small></a>`).join('')}</div>`).join('')}</html>`;
  await fs.writeFile(path.join(out,'index.html'),gallery);
  for(const format of formats){
   await page.setViewportSize({width:1200,height:1500});
   await page.goto('file://'+path.join(out,'index.html'));
   await page.evaluate(name=>{document.querySelectorAll('h2').forEach(el=>{if(!el.textContent.startsWith(name)){el.nextElementSibling.remove();el.remove()}})},format.name);
   await page.evaluate(()=>Promise.all(Array.from(document.images).map(img=>img.decode())));
   await page.screenshot({path:path.join(out,format.name+'-overview.jpg'),type:'jpeg',quality:92,fullPage:true});
  }
  await fs.unlink(path.join(out,'render.html'));
 } finally {await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
