'use strict';
/* Desenha o cenário da ilha em SVG */
function tree(x,y,s,c1,c2){
  return `<g transform="translate(${x} ${y}) scale(${s})">
    <ellipse cx="0" cy="34" rx="26" ry="6" fill="#000" opacity=".08"/>
    <rect x="-5" y="6" width="10" height="28" rx="4" fill="#c79a74"/>
    <circle cx="-16" cy="0" r="18" fill="${c1}"/><circle cx="16" cy="0" r="18" fill="${c1}"/>
    <circle cx="0" cy="-14" r="22" fill="${c1}"/><circle cx="0" cy="4" r="18" fill="${c1}"/>
    <circle cx="-8" cy="-20" r="8" fill="#fff" opacity=".35"/>
    <circle cx="10" cy="-4" r="2.2" fill="${c2}"/><circle cx="-12" cy="6" r="2.2" fill="${c2}"/>
  </g>`;
}
function flowers(p, seed){
  let out='', r=seed;
  const rnd=()=>{ r=(r*9301+49297)%233280; return r/233280; };
  for(let i=0;i<34;i++){
    const x=30+rnd()*340, y=330+rnd()*260;
    if(Math.abs(x-200)<40 && y>360) continue;
    const col=[p.flower,'#fff','#ffd1e3','#fff3a8'][i%4];
    out+=`<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><circle r="3" fill="${col}"/><circle r="1.2" fill="#ffcf4d"/></g>`;
  }
  for(let i=0;i<18;i++){ const x=20+rnd()*360, y=320+rnd()*280; out+=`<path d="M${x.toFixed(1)} ${y.toFixed(1)} q2 -6 4 0 q2 -6 4 0" fill="none" stroke="${p.ground2}" stroke-width="2" stroke-linecap="round"/>`; }
  return out;
}
function xmasTree(x,y){
  return `<g transform="translate(${x} ${y})">
    <ellipse cx="0" cy="44" rx="22" ry="5" fill="#000" opacity=".1"/>
    <rect x="-4" y="30" width="8" height="12" fill="#a8764f"/>
    <path d="M-26 34 L0 4 L26 34Z" fill="#3fae7a"/><path d="M-22 18 L0 -10 L22 18Z" fill="#46bb84"/><path d="M-16 2 L0 -22 L16 2Z" fill="#52c890"/>
    <path d="M-20 26 Q0 34 20 24 M-15 10 Q0 18 15 8" stroke="#fff" stroke-width="1.6" fill="none" stroke-dasharray="2 3"/>
    <circle cx="-10" cy="24" r="3" fill="#ff5d7a"/><circle cx="8" cy="28" r="3" fill="#ffd84d"/><circle cx="4" cy="12" r="2.6" fill="#5db8ff"/><circle cx="-6" cy="6" r="2.6" fill="#ff5d7a"/>
    <path d="M0 -32 l3 6 6.5 1 -4.7 4.5 1.1 6.5 -5.9 -3.1 -5.9 3.1 1.1 -6.5 -4.7 -4.5 6.5 -1z" fill="#ffd84d" stroke="#e6a92e" stroke-width="1"/>
  </g>`;
}
function bunting(y){
  const cols=['#ff6b6b','#ffd84d','#5db8ff','#7fdc8a','#ff9fc8'];
  let s=`<path d="M-10 ${y} Q200 ${y+40} 410 ${y}" fill="none" stroke="#8a6a4a" stroke-width="1.5"/>`;
  for(let i=0;i<14;i++){ const t=i/13, x=-10+420*t, yy=y+40*4*t*(1-t)*0.5*2; s+=`<path d="M${x-8} ${yy} L${x+8} ${yy} L${x} ${yy+16}Z" fill="${cols[i%5]}"/>`; }
  return s;
}

function sceneSVG(island, events){
  const p=island.pal, ids=new Set(events.map(e=>e.id));
  const xmas = ids.has('natal') || ids.has('anonovo') || ids.has('reveillon');
  const junina = ids.has('junina');
  const bday = ids.has('aniversario');
  return `<svg viewBox="0 0 400 700" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" class="scene-svg">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p.sky1}"/><stop offset="1" stop-color="${p.sky2}"/></linearGradient>
    <linearGradient id="sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p.sea2}"/><stop offset="1" stop-color="${p.sea}"/></linearGradient>
    <radialGradient id="gr" cx=".5" cy=".4" r=".7"><stop offset="0" stop-color="${p.ground}"/><stop offset="1" stop-color="${p.ground2}"/></radialGradient>
  </defs>
  <rect width="400" height="700" fill="url(#sky)"/>
  <g opacity=".9" fill="#fff"><ellipse cx="70" cy="70" rx="38" ry="12"/><ellipse cx="90" cy="62" rx="22" ry="12"/><ellipse cx="320" cy="96" rx="44" ry="13"/><ellipse cx="300" cy="88" rx="20" ry="11"/></g>
  <rect y="120" width="400" height="580" fill="url(#sea)"/>
  <g stroke="#fff" stroke-width="2.5" fill="none" opacity=".55" stroke-linecap="round" class="waves">
    <path d="M20 150 q10 -6 20 0 q10 6 20 0"/><path d="M300 140 q10 -6 20 0 q10 6 20 0"/><path d="M330 640 q10 -6 20 0 q10 6 20 0"/><path d="M30 660 q10 -6 20 0 q10 6 20 0"/>
  </g>
  <ellipse cx="200" cy="420" rx="250" ry="252" fill="${p.sand}"/>
  <ellipse cx="200" cy="414" rx="236" ry="236" fill="url(#gr)"/>
  <path d="M200 300 C 186 360, 226 420, 196 480 S 210 600, 200 700" stroke="${p.path}" stroke-width="44" fill="none" stroke-linecap="round"/>
  <path d="M200 300 C 186 360, 226 420, 196 480 S 210 600, 200 700" stroke="#fff" stroke-opacity=".25" stroke-width="30" fill="none" stroke-dasharray="2 18" stroke-linecap="round"/>
  ${flowers(p, island.id.length*97)}
  ${junina ? bunting(196) : ''}
  ${tree(52,238,1.05,p.tree1,p.flower)}${tree(348,232,1.1,p.tree2,p.flower)}${tree(110,198,.8,p.tree2,p.flower)}${tree(292,196,.78,p.tree1,p.flower)}
  <!-- casa -->
  <g transform="translate(200 238)">
    <ellipse cx="0" cy="66" rx="70" ry="10" fill="#000" opacity=".08"/>
    <rect x="-50" y="0" width="100" height="64" rx="14" fill="${p.wall}" stroke="#e8d8c8" stroke-width="2"/>
    <path d="M-62 8 C-62 -50 62 -50 62 8 Z" fill="${p.roof}"/>
    <g fill="#fff" opacity=".22"><circle cx="-30" cy="-16" r="8"/><circle cx="-8" cy="-26" r="8"/><circle cx="18" cy="-24" r="8"/><circle cx="38" cy="-10" r="8"/><circle cx="-44" cy="0" r="7"/><circle cx="4" cy="-8" r="8"/></g>
    <rect x="34" y="-44" width="10" height="20" rx="3" fill="#c98a6a"/>
    <path d="M-16 64 L-16 30 A16 16 0 0 1 16 30 L16 64Z" fill="${p.door}"/>
    <path d="M0 44 C-6 38 -6 32 0 34 C6 32 6 38 0 44Z" fill="#fff" opacity=".9"/>
    <circle cx="-34" cy="22" r="10" fill="#cfefff" stroke="${p.roof}" stroke-width="3"/><circle cx="34" cy="22" r="10" fill="#cfefff" stroke="${p.roof}" stroke-width="3"/>
    ${xmas ? `<path d="M-58 8 Q-40 18 -20 8 Q0 18 20 8 Q40 18 58 8" stroke="#3fae7a" stroke-width="4" fill="none"/>${[-48,-30,-10,10,30,48].map((x,i)=>`<circle cx="${x}" cy="${12+(i%2)*3}" r="3" fill="${['#ff5d7a','#ffd84d','#5db8ff'][i%3]}"/>`).join('')}<circle cx="0" cy="-2" r="8" fill="none" stroke="#3fae7a" stroke-width="4"/><circle cx="0" cy="-10" r="2.5" fill="#ff5d7a"/>` : ''}
    ${bday ? `<g transform="translate(-74 -6)"><path d="M0 0 C-8 -16 8 -16 0 0" fill="#ff7fa6"/><line x1="0" y1="0" x2="0" y2="22" stroke="#999"/></g><g transform="translate(74 -10)"><path d="M0 0 C-8 -16 8 -16 0 0" fill="#7fc9ff"/><line x1="0" y1="0" x2="0" y2="22" stroke="#999"/></g>` : ''}
  </g>
  ${xmas ? xmasTree(118,300) : ''}
  <!-- marco da ilha -->
  <g transform="translate(316 330)"><ellipse cx="0" cy="22" rx="24" ry="6" fill="#000" opacity=".1"/><text x="0" y="16" font-size="38" text-anchor="middle">${island.mark}</text></g>
  <!-- caixa de correio -->
  <g transform="translate(262 312)"><rect x="-2" y="0" width="4" height="22" fill="#c79a74"/><rect x="-12" y="-14" width="24" height="16" rx="7" fill="${p.roof}"/><path d="M0 -8 C-3 -11 -3 -13 0 -12 C3 -13 3 -11 0 -8Z" fill="#fff"/></g>
  <!-- cerca -->
  <g fill="#fff" stroke="#e6d6c6" stroke-width="1.5">${[0,1,2,3,4].map(i=>`<rect x="${70+i*14}" y="318" width="8" height="20" rx="3"/>`).join('')}<rect x="66" y="324" width="70" height="5" rx="2"/></g>
  <!-- píer -->
  <g transform="translate(200 640)"><rect x="-32" y="-10" width="64" height="70" fill="#d9a878"/>${[0,1,2,3,4].map(i=>`<line x1="-32" x2="32" y1="${-10+i*14}" y2="${-10+i*14}" stroke="#b8865a" stroke-width="2"/>`).join('')}</g>
</svg>`;
}
