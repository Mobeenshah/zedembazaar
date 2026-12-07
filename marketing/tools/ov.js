const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();
const p=await b.newPage({viewport:{width:1080,height:1920}});
await p.goto('file://'+__dirname+'/ov.html');await p.waitForTimeout(2500);
for(const id of await p.$$eval('.o',e=>e.map(x=>x.id))){await (await p.$('#'+id)).screenshot({path:__dirname+'/ov/'+id+'.png',omitBackground:true});}
await b.close()})();
