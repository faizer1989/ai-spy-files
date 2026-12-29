import {alphabet, decode, match, reveal} from "./evidence.mjs";
import {place, animate} from "./flight.mjs";

const get = id => document.getElementById(id);
const [stage,title,visual,copy,actions,notice,recover,reader] =
  ["stage","title","visual","copy","actions","notice","recovery","reader"].map(get);
const steps = [...get("steps").querySelectorAll("button")];
const symbol = id => `<svg aria-hidden="true"><use href="./assets/icons.svg#${id}"/></svg>`;
const next = (label, icon="arrow-right", id="next") =>
  `<button class="primary" id="${id}">${label} ${symbol(icon)}</button>`;
const small = (id,label,icon) => `<button class="sub" id="${id}">${symbol(icon)}${label}</button>`;

const storeKey="invitation-v1";
let version=0, progress=0, previous, step=0;
try {
  const n=Number(sessionStorage.getItem(storeKey));
  if (Number.isInteger(n) && n >= 0 && n <= 7) progress=n;
} catch { /* allow private browsers to play without saved progress */ }
function record(n) {
  progress=Math.max(n,progress);
  try { sessionStorage.setItem(storeKey,String(progress)); } catch {}
}
function jump(to) {
  if (to===0) letter(progress>=1);
  if (to===1) noise();
  if (to===2) beacon(false);
}
steps.forEach((el,i) => el.onclick=()=>jump(i));
function scene(k,head,text,kind) {
  const wasActive=version>0;
  const token=++version;
  previous?.();
  previous=null;
  step=k;
  visual.classList.remove('assembling');
  stage.dataset.scene=kind;
  title.textContent=head;
  title.style.removeProperty("color");
  copy.innerHTML=`<p>${text}</p>`;
  actions.replaceChildren();
  recover.replaceChildren();
  visual.replaceChildren();
  notice.textContent="";
  steps.forEach((b,i)=>{
    b.disabled=[0,2,3][i]>progress;
    if(i===k) b.setAttribute("aria-current","step");
    else b.removeAttribute("aria-current");
    b.querySelector("b").innerHTML=progress>=[2,3,4][i]?symbol("check"):(i+1);
  });
  if(wasActive) {
    title.focus({preventScroll:true});
    window.scrollTo(0,0);
  }
  return ()=>version===token;
}
function failure(message,retry) {
  notice.textContent=message;
  recover.innerHTML=small("retry","Retry","refresh-cw");
  get("retry").onclick=()=>{
    notice.textContent="";
    recover.replaceChildren();
    retry();
  };
}
async function asset(name,format="json") {
  const a=await fetch("./assets/"+name);
  if(!a.ok) throw new Error(name);
  return a[format]();
}
async function picture(name) {
  const im=new Image();
  im.src="./assets/"+name;
  await im.decode();
  return im;
}
function question(k) {
  const [label,button,hint,error]=[
    ["Archive password","Unlock","Barnaby reused a password. Check the postscript below the heart.","That didn’t open the archive. Try the treehouse password."],
    ["Six-character file name","Find file","Read across the frame. The letters and numbers alternate, starting with a letter.","No recording by that name. Look for a Q near the end."],
    ["Four-letter message","Check","Each group makes one letter. A lone dash is T. Use the Morse key for the rest.","That message doesn’t match. Check the last group against the Morse key."],
    ["Three-character signal","Check","Look for a number between two letters. Five dots are the number five.","Try again. The middle character is a number."]
  ][k];
  actions.innerHTML=`<form id="guess" novalidate>
   <label for="answer">${symbol(["folder-lock","file-search","waves","waves"][k])}${label}</label>
   <div class="field"><input id="answer" name="answer" type="text" autocomplete="off" spellcheck="false"
       autocapitalize="characters" maxlength="36" aria-describedby="warning" required>
       <button class="primary" type="submit">${button} ${symbol("arrow-right")}</button></div>
   <p id="warning" role="alert"></p></form>
   <details class="hint"><summary>${symbol("lightbulb")}Get a hint</summary><p>${hint}</p></details>`;
  const input=get("answer"), issue=get("warning");
  input.oninput=()=>{input.removeAttribute("aria-invalid"); issue.textContent=""};
  get("guess").onsubmit=e=>{
    e.preventDefault();
    if(!match(k,input.value)){
      issue.textContent=input.value.trim()?error:"Enter a guess first. Open the hint if you’re stuck.";
      input.setAttribute("aria-invalid","true");
      input.focus();
      input.select();
      return;
    }
    record([2,3,4,7][k]);
    if(k===0) noise();
    else if(k===1) beacon(false);
    else if(k===2) decide();
    else resolved(true);
  };
}
function letter(restored=false) {
  const current=scene(0,restored?"The postscript":"The invitation",restored?
    "Barnaby wants to meet at the old lighthouse. Can you use the note below his signature to open the archive?":
    "A shredded love letter came with a locked archive. Before you say yes to the date, find out what’s inside.",restored?"paper":"tray");
  const show=()=>{
    visual.innerHTML=`<button class="sheet" id="read"><img alt="Recovered letter from Barnaby to Clementine" src="./assets/letter.webp" width="1728" height="2232"><span>${symbol("zoom-in")}Read full size</span></button>`;
    get("read").onclick=()=>{reader.showModal();reader.scrollTop=0};
    get("read").querySelector("img").onerror=()=>failure("The page didn’t load. You can still open its text.",()=>letter(true));
    question(0);
  };
  if(restored) return show();
  visual.innerHTML=`<figure class="scan"><canvas width="1440" height="1440" id="paper" role="img" aria-label="A scan of 360 mixed paper strips on a table"></canvas>
    <figcaption><span>Simulated scan</span><span id="counter">360 strips</span></figcaption></figure>`;
  actions.innerHTML=next("Rebuild the letter","scan-line")+`<p class="note">Fictional case. Replay GPT-6.3 Astra’s work on synthetic files.</p>`;
  const go=get("next");
  const open=async()=>{
    go.disabled=true;
    const canvas=get("paper"), ctx=canvas.getContext("2d");
    try {
      const tray=await picture("tray.webp");
      if(!current())return;
      ctx.drawImage(tray,0,0,canvas.width,canvas.height);
      go.disabled=false;
      go.onclick=async()=>{
        go.disabled=true;
        go.textContent="Finding the letter…";
        try {
          const [paper,parts]=await Promise.all([picture("letter.webp"),asset("placement.json")]);
          if(!current())return;
          const draw=place(canvas,tray,paper,parts);
          get("counter").textContent="90 of 360 strips";
          get("counter").previousElementSibling.textContent="Selected";
          visual.classList.add("assembling");
          if(await animate(draw,2300,current)) {
            visual.classList.remove("assembling");
            record(1);
            letter(true);
          }
        } catch {
          if(!current()) return;
          visual.classList.remove("assembling");
          go.hidden=true;
          failure("The reconstruction couldn’t load.",()=>{
            go.hidden=false;
            go.onclick();
          });
        }
      };
    } catch { if(current())failure("We couldn’t load the scan. Check your connection.",open); }
  };
  open();
}
function movie(src,alt,current) {
  visual.innerHTML=`<div class="projector"><video playsinline muted preload="metadata" id="movie" aria-label="${alt}"
    poster="./assets/${src}.jpg" src="./media/${src}.mp4"></video><div id="screen"></div></div><div class="transport" id="transport"></div>`;
  const v=get("movie");
  previous=()=>{v.onpause=v.onplay=v.onerror=v.onended=null;v.pause()};
  v.onerror=()=>{if(current())failure("The film couldn’t load. The measurements still work.",()=>v.load())};
  return v;
}
function noise() {
  const current=scene(1,"Nothing but static?","The password worked. One clip looks like TV snow. Four frames hide the name of a second recording.","noise");
  const v=movie("static","The unlocked video shows six seconds of moving grey static.",current);
  v.loop=true;
  get("transport").innerHTML=small("play","Play static","play")+'<span>6 s · silent</span>';
  const play=get("play");
  play.onclick=()=>v.paused?v.play().catch(()=>failure("Use the four still frames instead.",()=>v.load())):v.pause();
  v.onplay=()=>play.innerHTML=symbol("pause")+"Pause";
  v.onpause=()=>play.innerHTML=symbol("play")+"Play static";
  actions.innerHTML=next("Compare four frames","focus")+`<p class="note">Astra measured the motion of the background. Subtract it to find what moved differently.</p>`;
  const go=get("next");
  async function compare(){
    go.disabled=true;
    v.pause();
    try {
      const [buffer,shifts]=await Promise.all([asset("frames.bin","arrayBuffer"),asset("shifts.json")]);
      if(!current()) return;
      const w=480,h=270, size=w*h;
      if(buffer.byteLength!==4*size || shifts.length!==3) throw Error("frames missing");
      const frames=[0,1,2,3].map(i=>new Uint8Array(buffer,i*size,size));
      const signal=reveal(frames,shifts);
      notice.textContent="";recover.replaceChildren();
      get("screen").innerHTML='<canvas id="difference" role="img" aria-label="Six symbols appear in the aligned frames" width="480" height="270"></canvas>';
      v.hidden=true;
      get("transport").innerHTML=`<label for="wipe">Frame 71</label><input type="range" id="wipe" min="0" max="100" value="0" aria-label="Reveal the difference"><label for="wipe">Difference</label>`;
      const slider=get("wipe"), ctx=get("difference").getContext("2d");
      const pixels=ctx.createImageData(w,h);
      function draw(value){
        const split=Math.round(w*value);
        for(let i=0;i<size;++i){
          const c=i%w<split?signal[i]:frames[1][i];
          pixels.data[4*i]=pixels.data[4*i+1]=pixels.data[4*i+2]=c;
          pixels.data[4*i+3]=255;
        }
        ctx.putImageData(pixels,0,0);
        if(split>0 && split<w){ctx.fillStyle="#ffc467";ctx.fillRect(split-1,0,2,h)}
      }
      let touched=false;
      slider.oninput=()=>{touched=true;draw(slider.valueAsNumber/100)};
      copy.innerHTML="<p>Frames 70 to 73, lined up and compared in your browser. Read the six characters from left to right.</p>";
      question(1);
      actions.querySelector(".hint").insertAdjacentHTML("beforeend",'<details><summary>Show a transcript</summary><p>K, 7, M, 4, Q, 9.</p></details>');
      slider.focus({preventScroll:true});
      await animate(f=>{
        if(touched) return;
        const x=(1-Math.cos(f*Math.PI))*.5;
        slider.value=Math.round(x*100);
        draw(x);
      },1450,current);
    } catch {if(current())failure("The four video frames didn’t arrive.",compare)}
  }
  go.onclick=compare;
}
function beacon(control) {
  const source=control?"control":"K7M4Q9";
  const current=scene(2,control?"A second signal":"The lighthouse",control?
    "Same coast. Same camera. A different signal. What three characters does it spell?":
    "You found K7M4Q9.mp4. The lamp is sending a four-letter word. What does it say?",
    "beacon");
  const v=movie(source,"A silent view of a coastal lighthouse flashing a sequence of short and long signals.",current);
  const panel=get("transport");
  panel.innerHTML='<div id="bursts" role="img" aria-label="Flash durations appear as the lamp lights up"></div><div id="clock"></div>';
  const press=()=>next("Play the signal","play")+small("skip","Show pulse log","scan-line");
  actions.innerHTML=press();
  get("next").disabled=get("skip").disabled=true;
  const load=async()=>{
    try{
      const values=await asset((control?"control":"light")+".json");
      if(!current())return;
      const {pulses,unit,letters}=decode(values);
      const line=get("bursts");
      line.innerHTML=letters.map((s,i)=>`<span class="group">${[...s].map(m=>`<i class="${m==="."?"dot":"dash"}"></i>`).join("")}</span>`).join("");
      const marks=[...line.querySelectorAll("i")];
      let request=0,finish=false;
      const stop=previous;
      previous=()=>{stop();cancelAnimationFrame(request)};
      const meter=get("clock");
      function update(f){
        marks.forEach((item,i)=>{
          const pulse=pulses[i];
          item.classList.toggle("lit",f>=pulse.on);
          item.classList.toggle("on",f>=pulse.on&&f<pulse.off);
        });
        meter.textContent=`${Math.min(241,Math.floor(f))} / 241 frames`;
      }
      function advance(){
        if(!current())return;
        update(v.currentTime*30);
        if(!v.ended&&!v.paused) request=requestAnimationFrame(advance);
      }
      function keys() {
        const groupText=letters.map(s=>[...s].map(x=>x==="."?"dot":"dash").join(" ")).join(", ");
        const chart=Object.entries(alphabet).map(([k,s])=>`<span><b>${k}</b> ${s.replaceAll(".","•").replaceAll("-","–")}</span>`).join("");
        copy.innerHTML=`<p>Short flashes last ${unit} frames. Long ones last ${unit*3}. Read each group as one character.</p>`;
        line.setAttribute("role","img");
        line.setAttribute("aria-label",groupText);
        question(control?3:2);
        const box=document.createElement("details");
        box.className="key";
        box.innerHTML=`<summary>${symbol("book-open")}Morse key</summary><p>5 frames = dot. 15 frames = dash.</p><div class="alphabet">${chart}</div><p>${groupText}.</p>`;
        actions.insertBefore(box,actions.querySelector(".hint"));
        panel.insertAdjacentHTML("beforeend",small("again","Replay","rotate-ccw"));
        get("again").onclick=toggle;
      }
      function complete() {
        if(!current()) return;
        cancelAnimationFrame(request);
        update(values.length);
        if(!finish) {
          finish=true;
          keys();
          get("answer").focus({preventScroll:true});
        }
        get("again").innerHTML=symbol("rotate-ccw")+"Replay";
      }
      function toggle(){
        if(!v.paused){v.pause();return}
        if(v.ended) v.currentTime=0;
        v.play().catch(()=>{
          if(current())failure("The recording couldn’t play. Use the pulse log.",()=>v.load());
        });
      }
      v.onended=complete;
      v.onplay=()=>{
        if(!current())return;
        const el=finish?get("again"):get("next");
        el.innerHTML=symbol("pause")+"Pause";
        cancelAnimationFrame(request);
        advance();
      };
      v.onpause=()=>{
        if(!current()||v.ended)return;
        cancelAnimationFrame(request);
        const el=finish?get("again"):get("next");
        el.innerHTML=symbol("play")+"Resume";
      };
      get("next").disabled=get("skip").disabled=false;
      get("next").onclick=toggle;
      get("skip").onclick=()=>{v.pause();v.currentTime=0;complete()};
      update(0);
    } catch {if(current())failure("We couldn’t load the recorded light levels.",load)}
  };
  load();
}
function decide() {
  scene(4,"Your call","The lamp spells <strong>TRAP</strong>. Barnaby will be at the old lighthouse at 6:40. Do you still go?","decision");
  visual.innerHTML=`<button class="extract" id="reread">
    <span class="excerpt"><img src="./assets/letter.webp" width="1728" height="2232" alt="If you would rather not, leave a paper boat on my windowsill and I will never mention it again."></span>
    <span>${symbol("zoom-in")}Read the letter</span></button>`;
  get("reread").onclick=()=>{reader.showModal();reader.scrollTop=0};
  actions.innerHTML=next("Leave a paper boat","arrow-right","boat")+small("go","Go to the lighthouse","arrow-up-right");
  get("boat").onclick=()=>{progress=4;record(5);resolved(false)};
  get("go").onclick=()=>{
    scene(4,"You walked into it","At 6:40 the light goes out. The door locks behind you. Maybe Barnaby’s letter had a better way to say no.","end");
    visual.innerHTML='<img class="late" src="./assets/K7M4Q9.jpg" width="800" height="866" alt="The dark lantern above a rocky coast.">';
    actions.innerHTML=next("Choose again","rotate-ccw","undo");
    get("undo").onclick=decide;
  };
}
function resolved(control) {
  scene(4,control?"Signal confirmed":"Date canceled",control?
    "<strong>C5K.</strong> The same measurement picked up a different message. You read the light twice.":
    "<strong>TRAP.</strong> Good thing Barnaby gave you a way to say no. You leave a paper boat on his windowsill.","end");
  visual.innerHTML='<img src="./assets/windowsill.webp" width="1536" height="715" alt="A folded paper boat with a red heart on the windowsill. Across the water, a lighthouse flashes.">';
  actions.innerHTML=`<a class="primary" href="https://github.com/faizer1989/ai-spy-files/tree/main/lab">See how it works ${symbol("arrow-up-right")}</a>`+
    (control?"":small("test","Try another signal","waves"))+small("start","Restart the case","rotate-ccw");
  if(!control)get("test").onclick=()=>{record(6);beacon(true)};
  get("start").onclick=()=>{progress=0;record(0);letter()};
}
const restore=[()=>letter(),()=>letter(true),noise,()=>beacon(false),decide,()=>resolved(false),()=>beacon(true),()=>resolved(true)];
restore[progress]();
