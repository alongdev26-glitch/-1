// usage: node dbg.js <port>  -> prints page errors (use when a preview hangs)
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:1080,height:1920}});
p.on('pageerror',e=>console.log('ERR',e.message));await p.goto('http://127.0.0.1:'+process.argv[2]+'/scene.html');await p.waitForTimeout(15000);console.log('loaded',await p.evaluate(()=>window.loaded));await b.close()})();
