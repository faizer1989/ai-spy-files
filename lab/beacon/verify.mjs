// Usage: node verify.mjs ./morsetranslate light.csv
import fs from 'node:fs'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
const {MorseDecoder}=await import(pathToFileURL(resolve(process.argv[2],'src/morse.js')).href)
const decoder=new MorseDecoder()
const rows=fs.readFileSync(process.argv[3],'utf8').trim().split(/\r?\n/).slice(1).map(x=>x.split(',').map(Number))
const changes=rows.map((r,i)=>i?r[2]-rows[i-1][2]:0)
let on=false
for(let i=0;i<rows.length;i++){
 if(Math.abs(changes[i])>10)on=changes[i]>0
 decoder.signal(on,rows[i][1]*1000)
}
const last=rows.at(-1)[1]*1000+1000
decoder.tick(last)
const state=decoder.view(last)
console.log(JSON.stringify({text:state.text.trim(),symbols:state.raw.trim(),unit_ms:state.unit,letters:decoder.letters},null,2))
