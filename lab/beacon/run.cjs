/* Usage: node run.cjs path-to-world path-to-morse MESSAGE out-folder [proof]
   Read-only local resources, pinned sources in the accompanying notes. */
const {chromium}=require('playwright'), fs=require('node:fs'), path=require('node:path')
const [world,morse,message,out,proof]=process.argv.slice(2)
const three=path.resolve(path.dirname(require.resolve('three')),'..')
const origin='http://127.0.0.1:39361'
const {pathToFileURL}=require('node:url')
function edit(s,a,b){if(!s.includes(a))throw Error(a);return s.replace(a,b)}
const imports={three:'/three/build/three.webgpu.js','three/webgpu':'/three/build/three.webgpu.js','three/tsl':'/three/build/three.tsl.js','three/addons/':'/three/examples/jsm/'}
const width=1080,height=1170
;(async()=>{
 const {encode}=await import(pathToFileURL(path.resolve(morse,'src/morse.js')).href)
 const pattern=encode(message),lead=30,unit=5,trail=36
 const light=[...Array(lead).fill(0),...pattern.flatMap(a=>Array(unit*a.units).fill(+a.on)),...Array(trail).fill(0)]
 if(!pattern.length)throw Error('empty')
 fs.mkdirSync(out,{recursive:true})
 fs.writeFileSync(path.join(out,'timing.json'),JSON.stringify({pattern,lead,unit,trail,fps:30,message,frames:light.length}))
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio']})
 try{
 const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1})
 page.on('console',m=>{if(m.type()==='error'||/^\[/.test(m.text()))console.log(m.text().slice(0,230))})
 page.on('pageerror',e=>console.warn(e.message))
 await page.route('**/*',async route=>{
   const u=new URL(route.request().url())
   if(u.origin!==origin)return route.abort()
   const lib=u.pathname.startsWith('/three/'), name=lib?u.pathname.slice(7):u.pathname.slice(1)
   const base=lib?three:path.resolve(world,'src'), f=path.resolve(base,name)
   if(!f.startsWith(base+path.sep)||!fs.existsSync(f)||!(/\.(js|css|html)$/.test(name)))return route.fulfill({status:404,body:''})
   let body=fs.readFileSync(f,'utf8')
   if(name==='index.html')body=edit(body,'<head>', '<head><script type="importmap">'+JSON.stringify({imports})+'</script>')
   if(name==='main.js')body=edit(body,'    station();','    station(state.beam);')
   if(name==='lighthouse.js'){
     body=edit(body,'import { vec2','import { uniform, vec2')
     body=edit(body,'const source=(power)=>{','const level=uniform(0); const source=(power)=>{const glow=power>10?level:u.lamps;')
     body=edit(body,'mul(power),u.lamps);','mul(power),glow);')
     body=edit(body,'mat.userData.bloom=u.lamps;','mat.userData.bloom=glow;')
     body=edit(body,'return ()=>{\n    lens.intensity=23*u.lamps.value;','return on=>{level.value=on?u.lamps.value:0; lens.intensity=23*level.value;')
   }
   return route.fulfill({contentType:name.endsWith('html')?'text/html':name.endsWith('css')?'text/css':'text/javascript',body})
 })
 await page.goto(origin+'/index.html?hud=0&capture=1&time=1',{waitUntil:'load'})
 const s=await page.evaluate(()=>window.__worldReady)
 if(!s?.webgpu)throw Error(JSON.stringify(s)||'no scene')
 const cdp=await page.context().newCDPSession(page)
 console.log(s,light.length)
 for(const i of (proof?[0,34,90,light.length-9]:light.keys())){
   const t=i/30
   await page.evaluate(async({t,on})=>{
      const w=window.__worldTaste,c=w.camera
      window.__setCaptureState({seconds:2+t,beam:on,beamAngle:-.53+.128*t,time:1,showLabels:false})
      c.position.set(0.7+.17*t,2.25+.12*t,35.6-.86*t)
      c.fov=47.5-.5*t;c.lookAt(2.9+.22*t,10.65+.68*t,-29)
      c.updateProjectionMatrix()
      await window.__stepFrame(0)
   },{t,on:!!light[i]})
   const {data}=await cdp.send('Page.captureScreenshot',{format:'jpeg',quality:98,fromSurface:true})
   fs.writeFileSync(path.join(out,String(i).padStart(4,'0')+'.jpg'),Buffer.from(data,'base64'))
   if(i%30===0)console.log('frame',i)
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
