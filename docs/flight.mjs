// A replay of the model's geometry. A tile uses the recovered pixels at
// its destination and starts at the corresponding position in the scan.
const bound = x => Math.max(0, Math.min(1, x));
const ease = x => (x = bound(x), x*x*(3 - 2*x));
export function place(canvas, tray, sheet, strips) {
  const c = canvas.getContext("2d"), n = canvas.width;
  const q = n / 7811, p = n / 2232, ox = (n - p*1728)/2;
  const tiles = strips.map(({source_center:[x,y],source_angle_deg_clockwise:angle,
    destination_center:[tx,ty],width:w,height:h, id}) => ({
    x:x*q,y:y*q,angle: ((angle+180)%360-180)*Math.PI/180,
    tx:ox+(tx+.5)*p,ty:(ty+.5)*p,sx:tx+.5-w/2,sy:ty+.5-h/2,
    w,h,delay:((tx/1728)*.45 + ty/2232*.32 + (id*17%89)/89*.23)
  }));
  return function draw(t) {
    t=bound(t);
    c.clearRect(0,0,n,n);
    if(t>=1) {
      c.drawImage(sheet,ox,0,1728*p,n);
      return;
    }
    c.save();
    c.globalAlpha=1-ease((t-.18)/.29);
    c.drawImage(tray,0,0,n,n);
    c.fillStyle="rgba(3,17,20,"+(.77*ease(t/.28))+")";
    c.fillRect(0,0,n,n);
    c.restore();
    if(!t) return;
    for(const tile of tiles) {
      const {x,y,angle,tx,ty,sx,sy,w,h,delay} = tile;
      const f=ease((t-.18-delay*.32)/.50);
      const light=ease((t-delay*.12)/.09)*(1-ease((t-.29)/.23));
      const rise=Math.sin(f*Math.PI), size=(q*(1-f)+p*f)*(1+rise*.15);
      c.save();
      c.translate(x+(tx-x)*f,y+(ty-y)*f - rise*.09*n);
      c.rotate((1-f)*angle);
      c.scale(size,size);
      c.drawImage(sheet,sx,sy,w,h,-w/2,-h/2,w+.75,h+.75);
      if(light>0){
        c.lineWidth=15;
        c.strokeStyle="rgba(255,176,59,"+light+")";
        c.strokeRect(-w/2,-h/2,w,h);
      }
      c.restore();
    }
  };
}
export function animate(draw, duration, isCurrent) {
  if(matchMedia("(prefers-reduced-motion: reduce)").matches) duration=0;
  return new Promise(resolve=>{
    let start;
    function frame(t) {
      if(!isCurrent()) return resolve(false);
      start ??= t;
      const f=duration?Math.min(1,(t-start)/duration):1;
      draw(f);
      if(f<1) requestAnimationFrame(frame);
      else resolve(true);
    }
    requestAnimationFrame(frame);
  });
}
