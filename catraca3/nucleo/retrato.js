// Retrato líquido do Catraca original (catraca/retrato-agua.js). Aqui ele é criado uma vez e reaproveitado.
const tau = 2 * Math.PI;
// Radii are fractions of the portrait width, shared by desktop and mobile.
const dropRadii = [.102, .042, .074, .055, .113, .038, .078, .048, .096, .061, .043];
const between = (lo, hi) => lo + Math.random()*(hi-lo);
const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo,n));
const turn = radians => Math.atan2(Math.sin(radians), Math.cos(radians));
const cruise = () => (Math.random()<.5 ? -1 : 1)*between(.12,.52);

function sample(angle) {
  const x = Math.cos(angle), y = Math.sin(angle);
  const base = .344 / (Math.abs(x) ** 2.55 + Math.abs(y) ** 2.55) ** (1 / 2.55);
  return {angle, x, y, base, side:Math.max(Math.abs(x), Math.abs(y))};
}

function initWaterline(host) {
  const path = host.querySelector('#bio-waterline path');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const samples = Array.from({length:96}, (_, i) => sample(tau * i / 96));
  const layer = host.querySelector('[data-oil-drops]');
  const image = host.querySelector('img');
  let fieldScale = 1, outerLimit = .495;
  image.draggable = false;
  host.style.setProperty('--oil-texture', 'url("' + image.src + '")');
  function ellipse() {
    const drop = document.createElementNS(layer.namespaceURI, 'ellipse');
    layer.append(drop);
    return drop;
  }
  function paint(node, cx, cy, rx, ry) {
    node.setAttribute('cx', (.5+cx).toFixed(4));
    node.setAttribute('cy', (.5+cy).toFixed(4));
    node.setAttribute('rx', rx.toFixed(4));
    node.setAttribute('ry', ry.toFixed(4));
  }
  const drops = dropRadii.map((nominal, i) => {
    const phase = (i + .45)*tau/dropRadii.length;
    const gap = between(.04,.20), speed = cruise();
    return {drop:ellipse(), size:nominal*between(.91,1.09), phase, angle:phase+between(-.13,.13),
      speed, cruise:speed, breath:between(.55,1.4), gap, goalGap:gap, next:between(.4,2.4), kick:0, squash:0};
  });
  const splashes = [];
  let visible = false, frame = 0, last = null, time = 0;
  let aim = 0, direction = 0, pull = 0, target = 0, release = Infinity, engaged = false;
  let pointerRadius = 0, grip = null;

  function radius({angle:a, base, side}) {
    const current = a + .22*Math.sin(2*a + .47*time);
    const drift = .032*Math.sin(3*current - .98*time)
      + .018*Math.sin(5*a + .74*time + .65*Math.sin(.39*time))
      + .008*Math.sin(2*a + 1.27*time);
    const local = Math.exp(11*(Math.cos(a-direction)-1));
    return Math.min(.486/side, base + drift + pull*local);
  }
  function render(dt = 0) {
    if (time >= release) target = 0;
    direction += turn(aim-direction) * (1 - Math.exp(-5*dt));
    pull += (target-pull) * (1 - Math.exp(-(engaged ? 6 : 2.7)*dt));
    const points = samples.map(s => {
      const {x, y} = s, r = radius(s);
      return (.5 + x*r).toFixed(4) + ' ' + (.5 + y*r).toFixed(4);
    });
    path.setAttribute('d', 'M' + points.join('L') + 'Z');

    drops.forEach(d => {
      const {drop, phase, size} = d;
      // Change destinations independently; damping keeps each turn continuous.
      if (time >= d.next) {
        d.cruise = cruise();
        d.goalGap = between(-.035,.26);
        d.next = time + between(1.2,4.2);
      }
      const delta = turn(aim-d.angle);
      const attraction = engaged ? Math.exp(-5*delta*delta) : 0;
      const held = grip?.drop === d;
      // Gentle separation lets neighbours trade places without piling up permanently.
      let apart = 0;
      for (const other of drops) {
        if (other === d) continue;
        const arc = turn(d.angle-other.angle);
        const space = (size+other.size)*2.3;
        if (Math.abs(arc)<space) apart += Math.sign(arc)*(1-Math.abs(arc)/space);
      }
      const steering = held ? 13*delta : d.cruise*(1-attraction) + 1.8*attraction*delta + .7*apart;
      d.speed += (steering-d.speed)*(1-Math.exp(-(held ? 16 : 1.8)*dt));
      d.angle += d.speed*dt;
      const s = sample(d.angle), edge = radius(s);
      const depth = d.goalGap + .016*Math.sin(phase*3+time*.94);
      const reach = held ? clamp(pointerRadius-edge,-.02,.30) : depth + (pointerRadius-edge-depth)*attraction*.6;
      d.gap += (reach-d.gap)*(1-Math.exp(-dt*(held ? 18 : 2)));
      d.kick *= Math.exp(-3*dt);
      d.squash *= Math.exp(-5*dt);
      const stretch = 1 + .12*Math.sin(2*phase + time*d.breath) + d.squash;
      const volume = size*(1+.095*Math.sin(phase + time*d.breath));
      const rx = volume*stretch, ry = volume/stretch;
      const limit = Math.min((outerLimit-rx)/Math.max(.001,Math.abs(s.x)), (outerLimit-ry)/Math.max(.001,Math.abs(s.y)));
      const r = Math.min(limit, edge + d.gap + d.kick);
      Object.assign(d,{cx:s.x*r,cy:s.y*r,rx,ry});
      paint(drop,d.cx,d.cy,rx,ry);
    });
    for (let i=splashes.length-1; i>=0; i--) {
      const p=splashes[i], u=(time-p.start)/1.35;
      if (u>=1) { p.node.remove(); splashes.splice(i,1); continue; }
      const lift=Math.sin(u*Math.PI), a=p.angle+p.side*lift*.63;
      const size=p.size*(1-u*u), s=sample(a);
      const r=Math.min((outerLimit-size)/s.side, radius(s)+.035+lift*.20);
      paint(p.node,s.x*r,s.y*r,size,size);
    }
  }
  const active = () => visible && !document.hidden && !motion.matches;
  function animate(now) {
    frame = 0;
    if (!active()) return;
    if (last === null || now - last >= 1000/30 - 1) {
      const dt = last === null ? 0 : Math.min(now-last, 100)/1000;
      time += dt;
      last = now;
      render(dt);
    }
    frame = requestAnimationFrame(animate);
  }
  function sync() {
    if (!active()) {
      cancelAnimationFrame(frame);
      frame = 0;
      last = null;
      target = 0; clearGrip();
    } else if (!frame) frame = requestAnimationFrame(animate);
  }
  function leave() {
    if (engaged) { engaged = false; release = Math.min(release, time+.18); }
    delete host.dataset.grip;
  }
  function clearGrip() {
    const id = grip?.id;
    grip = null;
    leave();
    if (id !== undefined && host.hasPointerCapture(id)) host.releasePointerCapture(id);
  }
  function finish(event) {
    if (grip?.id !== event.pointerId) return;
    const {drop:d, moved, velocity, stamp} = grip;
    if (event.type === 'pointerup') {
      if (!moved) {
        d.squash = .46;
        d.kick = .13;
        d.speed = between(.9,1.65)*Math.sign(d.cruise);
        for (const side of [-1,1]) {
          if (splashes.length>=6) splashes.shift().node.remove();
          splashes.push({node:ellipse(), angle:d.angle, start:time, size:d.size*.58, side});
        }
      } else if (event.timeStamp-stamp<160) {
        d.speed = clamp(velocity,-4.5,4.5);
        d.kick = .05;
      }
    }
    clearGrip();
  }
  function disturb(event) {
    if (!active() || !event.isPrimary || (event.type === 'pointerdown' && event.button !== 0)) return;
    const box = host.getBoundingClientRect();
    const x = ((event.clientX-box.left)/box.width - .5)/fieldScale, y = ((event.clientY-box.top)/box.height - .5)/fieldScale;
    const r=Math.hypot(x,y), angle = Math.atan2(y,x), delta = r-radius(sample(angle));
    // Hit-test the drawn ellipses, not just a fixed band around the picture.
    let nearest=null, distance=Infinity;
    for (const d of drops) {
      const gap=Math.hypot((x-d.cx)/d.rx,(y-d.cy)/d.ry);
      if (gap<distance) { distance=gap; nearest=d; }
    }
    if (!grip && (r<.24 || (distance>1.12 && (delta<-.055 || delta>.14)))) { leave(); return; }
    if (grip && event.pointerId!==grip.id) return;
    if (grip) {
      if (Math.hypot(event.clientX-grip.x,event.clientY-grip.y)>5) grip.moved=true;
      const dt=clamp((event.timeStamp-grip.stamp)/1000,.008,.12);
      const v=clamp(turn(angle-aim)/dt,-6,6);
      grip.velocity += (v-grip.velocity)*.55;
      grip.stamp=event.timeStamp;
    }
    aim = angle;
    pointerRadius = r;
    if (event.type === 'pointerdown') {
      grip = {id:event.pointerId,drop:nearest,x:event.clientX,y:event.clientY,stamp:event.timeStamp,velocity:0,moved:false};
      nearest.squash=.3;
      host.setPointerCapture(event.pointerId);
    }
    host.dataset.grip = grip ? 'held' : 'ready';
    if (!engaged && Math.abs(pull)<.004) direction = aim;
    engaged = true; release = Infinity;
    target = Math.max(-.035, Math.min(.065, .026 + delta*.85 + (event.buttons ? .016 : 0)));
  }

  render();
  host.classList.add('is-liquid');
  // Keep physics in the original portrait coordinates; only the gutter grows.
  new ResizeObserver(([entry]) => {
    const width = host.getBoundingClientRect().width;
    if (!width || !entry.contentRect.width) return;
    fieldScale = entry.contentRect.width / (.8 * width);
    outerLimit = .495 / fieldScale;
    const inset = (1-fieldScale)/2;
    path.parentNode.setAttribute('transform', 'translate('+inset+' '+inset+') scale('+fieldScale+')');
    render();
  }).observe(image);
  host.addEventListener('pointermove', disturb, {passive:true});
  host.addEventListener('pointerdown', disturb, {passive:true});
  host.addEventListener('pointerleave', () => { if (!grip) leave(); });
  for (const name of ['pointerup','pointercancel','lostpointercapture']) host.addEventListener(name, finish, {passive:true});
  motion.addEventListener('change', sync);
  document.addEventListener('visibilitychange', sync);
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); }).observe(host);
}

let host;
export function retrato(src, alt) {
  if (host) return host;
  host = document.createElement('div');
  host.className = 'water-portrait';
  host.innerHTML = '<svg width="0" height="0" aria-hidden="true" focusable="false"><defs><filter id="oil-cohesion" filterUnits="userSpaceOnUse" x="0" y="0" width="1" height="1"><feGaussianBlur stdDeviation=".012"/><feColorMatrix type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -9"/></filter><mask id="bio-waterline" x="0" y="0" width="1" height="1" maskUnits="objectBoundingBox" maskContentUnits="objectBoundingBox" style="mask-type:alpha"><g fill="white" filter="url(#oil-cohesion)"><g><path/><g data-oil-drops></g></g></g></mask></defs></svg><img width="460" height="460">';
  const img = host.querySelector('img');
  img.src = src; img.alt = alt;
  initWaterline(host);
  return host;
}
