const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();
const p=await b.newPage({viewport:{width:1080,height:1350},deviceScaleFactor:1});
await p.goto('file://'+__dirname+'/ads.html');await p.waitForTimeout(2500);
console.log('fonts',await p.evaluate(()=>document.fonts.check('700 40px "Zilla Slab"')));
for(const i of [1,2,3,4,5]){await (await p.$('#a'+i)).screenshot({path:__dirname+`/zedem-ad-${i}.png`});}
await b.close()})();
