const {chromium}=require('playwright');const fs=require('fs');const {spawn}=require('child_process');
const dir=process.argv[2],mode=process.argv[3]||'preview',port=process.argv[4]||8782,DUR=+(process.argv[5]||38.0);
(async()=>{
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:1080,height:1920}});
 p.on('console',m=>console.log('C:',m.text()));p.on('pageerror',e=>console.log('ERR',e.message));
 await p.goto(`http://127.0.0.1:${port}/scene.html`);await p.waitForFunction(()=>window.loaded,null,{timeout:120000});
 await p.evaluate(async ([w,a])=>{init(w,a);await ready},[JSON.parse(fs.readFileSync(dir+'/words.json')),JSON.parse(fs.readFileSync(dir+'/amp.json'))]);
 const grab=async(t,q)=>{await p.evaluate(t=>draw(t),t);const d=await p.evaluate(q=>document.getElementById('c').toDataURL('image/jpeg',q),q);return Buffer.from(d.split(',')[1],'base64')};
 if(mode==='preview'){
  const ts=(process.argv[6]||'1,3.5,5,7.6,10.5,14.5,18,19.7,21,23.9,28.5,32.9,34.5,36.5').split(',').map(Number);
  for(const t of ts){const t0=Date.now();fs.writeFileSync(`${dir}/pv_${t}.jpg`,await grab(t,.8));console.log(t,Date.now()-t0,'ms')}
 } else {
  const fps=30,N=Math.ceil(DUR*fps);
  const ff=spawn('ffmpeg',['-y','-f','image2pipe','-framerate',''+fps,'-c:v','mjpeg','-i','-','-c:v','libx264','-preset','medium','-crf','19','-pix_fmt','yuv420p',dir+'/'+(process.env.OUT||'video_noaudio.mp4')],{stdio:['pipe','ignore','inherit']});
  for(let i=+(process.env.START||0);i<N;i++){const buf=await grab(i/fps,.92);if(!ff.stdin.write(buf))await new Promise(r=>ff.stdin.once('drain',r));if(i%150==0)console.log('frame',i,'/',N,new Date().toISOString())}
  ff.stdin.end();await new Promise(r=>ff.on('close',r));
 }
 await b.close();
})();
