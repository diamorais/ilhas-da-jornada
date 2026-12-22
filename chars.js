'use strict';
/* Personagens em SVG fiel ao estilo Hello Kitty & Amigos (Sanrio) + suporte a roupas equipadas */
const OUT = '#8e7d94';
const ART_CHARS = new Set(['cinnamoroll','hellokitty','mymelody','kuromi','pompompurin','pochacco','keroppi','chococat','badtzmaru','tuxedosam']);
function charSVG(c, opts={}){
  if(ART_CHARS.has(c.id)){
    const cached = (typeof Scene3D!=='undefined' && Scene3D.cachedThumb) ? Scene3D.cachedThumb(c.id) : '';
    const fallback = `assets/chars/${c.id}.png`;
    const src = cached || (['cinnamoroll','hellokitty','mymelody','kuromi','pompompurin'].includes(c.id) ? fallback : '');
    if(typeof Scene3D!=='undefined' && Scene3D.getThumb && !cached){
      setTimeout(()=>Scene3D.getThumb(c.id, url=>{
        document.querySelectorAll(`img[data-glb-thumb="${c.id}"]`).forEach(im=>{ im.src=url; im.style.opacity=1; });
      }), 0);
    }
    if(src || (typeof Scene3D!=='undefined' && Scene3D.hasGLB && Scene3D.hasGLB(c.id))){
      return `<div class="char-art ${opts.still?'':'hop'}" style="width:100%;height:100%;display:grid;place-items:center"><img data-glb-thumb="${c.id}" src="${src||'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7'}" alt="${c.name}" style="width:94%;height:94%;object-fit:contain;filter:drop-shadow(0 4px 4px rgba(80,50,70,.18))"></div>`;
    }
  }
  const b=c.body, e=c.earColor||b, inn=c.inner||'#ffc9d9', sw=2;
  const st=`stroke="${OUT}" stroke-width="${sw}" stroke-linejoin="round"`;
  const eq = opts.eq || {};
  const pTop = eq.top ? pieceById(eq.top) : null;
  const pHat = eq.hat ? pieceById(eq.hat) : null;
  const pAcc = eq.acc ? pieceById(eq.acc) : null;
  const pShoes = eq.shoes ? pieceById(eq.shoes) : null;
  let behind='', ears='', earsFront='', headExtra='', face='', acc='', bodyExtra='', tail='';

  // ---------- cauda / asas ----------
  if(c.id==='cinnamoroll' || c.id==='floquinho') tail=`<circle cx="71" cy="83" r="6.5" fill="#fff" ${st}/><path d="M69 83 a2.5 2.5 0 1 1 4 0" fill="none" stroke="${OUT}" stroke-width="1.3"/>`;
  if(c.tail==='fan'){ const cols=['#2f8fa8','#4fb7c9','#7fd0c0','#2f8fa8','#4fb7c9']; tail=cols.map((col,i)=>{const a=(-70+i*35)*Math.PI/180;const x=50+Math.sin(a)*34,y=74-Math.cos(a)*30;return `<ellipse cx="${x}" cy="${y}" rx="9" ry="15" transform="rotate(${-70+i*35} ${x} ${y})" fill="${col}" ${st}/><circle cx="${x}" cy="${y-4}" r="3.5" fill="#ffd84d" stroke="#2f5a8a" stroke-width="1.5"/>`;}).join(''); }
  if(c.wingsBee) behind+=`<ellipse cx="30" cy="70" rx="12" ry="8" fill="#e8f7ff" ${st}/><ellipse cx="70" cy="70" rx="12" ry="8" fill="#e8f7ff" ${st}/>`;

  // ---------- orelhas & capuz ----------
  switch(c.ears){
    case 'floppylong': // Cinnamoroll: orelhas longas e fofas nas laterais
      earsFront=`<path d="M22 44 C4 44 -4 62 12 66 C22 68 28 56 26 48Z" fill="${e}" ${st}/><path d="M78 44 C96 44 104 62 88 66 C78 68 72 56 74 48Z" fill="${e}" ${st}/>`;
      break;
    case 'hoodrabbit': // My Melody: capuz rosa cobrindo a cabeça + 2 orelhas altas
      behind+=`<ellipse cx="50" cy="48" rx="34" ry="27" fill="${c.hood}" ${st}/>
        <ellipse cx="35" cy="14" rx="8.5" ry="20" transform="rotate(-10 35 14)" fill="${e}" ${st}/>
        <path d="M60 28 C62 10 74 6 77 18 C79 26 68 30 64 30Z" fill="${e}" ${st}/>`;
      break;
    case 'jester': // Kuromi: capuz preto com orelhas pontudas e pompons rosa
      behind+=`<ellipse cx="50" cy="48" rx="33" ry="26" fill="${c.hood}" ${st}/>
        <path d="M24 32 L14 8 L42 24Z" fill="${e}" ${st}/><path d="M76 32 L86 8 L58 24Z" fill="${e}" ${st}/>
        <circle cx="14" cy="8" r="4.5" fill="#ff85b3" ${st}/><circle cx="86" cy="8" r="4.5" fill="#ff85b3" ${st}/>`;
      break;
    case 'pointy':
      ears=`<path d="M21 40 L20 14 L44 26Z" fill="${e}" ${st}/><path d="M79 40 L80 14 L56 26Z" fill="${e}" ${st}/>`;
      if(c.inner && c.inner!==e) ears+=`<path d="M26 34 L25 19 L39 27Z" fill="${inn}"/><path d="M74 34 L75 19 L61 27Z" fill="${inn}"/>`;
      break;
    case 'floppy':
      earsFront=`<ellipse cx="20" cy="44" rx="8" ry="15" transform="rotate(24 20 44)" fill="${e}" ${st}/><ellipse cx="80" cy="44" rx="8" ry="15" transform="rotate(-24 80 44)" fill="${e}" ${st}/>`;
      break;
    case 'round':
      ears=`<circle cx="27" cy="27" r="10" fill="${e}" ${st}/><circle cx="73" cy="27" r="10" fill="${e}" ${st}/><circle cx="27" cy="27" r="5" fill="${inn}"/><circle cx="73" cy="27" r="5" fill="${inn}"/>`;
      break;
    case 'rabbit':
      ears=`<ellipse cx="38" cy="14" rx="7.5" ry="19" transform="rotate(-10 38 14)" fill="${e}" ${st}/><ellipse cx="62" cy="14" rx="7.5" ry="19" transform="rotate(10 62 14)" fill="${e}" ${st}/>`;
      break;
    case 'spiky':
      ears=`<path d="M28 28 L22 10 L38 22 L46 6 L54 22 L66 10 L68 28Z" fill="${e}" ${st}/>`;
      break;
    case 'crest':
      ears=`<path d="M50 24 L44 6 M50 24 L50 4 M50 24 L56 6" stroke="${e}" stroke-width="2.4" stroke-linecap="round"/><circle cx="44" cy="6" r="3" fill="${e}"/><circle cx="50" cy="4" r="3" fill="${e}"/><circle cx="56" cy="6" r="3" fill="${e}"/>`;
      break;
    case 'horn':
      ears=`<path d="M25 36 L27 12 L44 25Z" fill="${e}" ${st}/><path d="M75 36 L73 12 L56 25Z" fill="${e}" ${st}/><path d="M45 24 L50 2 L55 24Z" fill="#ffd84d" ${st}/>`;
      break;
    case 'antenna':
      ears=`<path d="M40 26 C38 14 32 10 28 10 M60 26 C62 14 68 10 72 10" stroke="${e}" stroke-width="2.4" fill="none" stroke-linecap="round"/><circle cx="28" cy="10" r="4" fill="${e}"/><circle cx="72" cy="10" r="4" fill="${e}"/>`;
      break;
  }

  // ---------- corpo ----------
  const topColor = pTop ? pTop.color : (c.overalls || b);
  let body=`<ellipse cx="50" cy="81" rx="16" ry="13" fill="${topColor}" ${st}/>`;
  if(pTop) bodyExtra+=`<path d="M36 72 Q50 80 64 72" stroke="${pTop.trim}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  else if(c.overalls) bodyExtra+=`<path d="M38 71 L41 80 M62 71 L59 80" stroke="${c.overalls}" stroke-width="4"/><circle cx="42" cy="80" r="2" fill="#ffd147"/><circle cx="58" cy="80" r="2" fill="#ffd147"/>`;
  if(c.shell) body=`<ellipse cx="50" cy="82" rx="22" ry="14" fill="${c.shell}" ${st}/>`;
  if(c.stripes) bodyExtra+=`<path d="M36 78 Q50 74 64 78 M36 86 Q50 82 64 86" stroke="#3b3548" stroke-width="3.5" fill="none"/>`;
  const sc=pShoes?pShoes.color:b;
  const feet=`<ellipse cx="41" cy="93" rx="6.8" ry="4.8" fill="${sc}" ${st}/><ellipse cx="59" cy="93" rx="6.8" ry="4.8" fill="${sc}" ${st}/>`;

  // ---------- cabeça ----------
  let head=`<ellipse cx="50" cy="48" rx="30" ry="23" fill="${b}" ${st}/>`;
  if(c.hood) head=`<ellipse cx="50" cy="51" rx="24" ry="19" fill="${b}" ${st}/>`;
  if(c.face) headExtra+=`<ellipse cx="50" cy="52" rx="22" ry="17" fill="${c.face}"/>`;
  if(c.splash) headExtra+=`<circle cx="33" cy="38" r="6" fill="#ff7fb3" opacity=".8"/><circle cx="68" cy="36" r="5" fill="#6fd0ff" opacity=".8"/><circle cx="62" cy="62" r="4" fill="#ffd166" opacity=".9"/>`;
  if(c.spots) headExtra+=`<circle cx="31" cy="40" r="2.6" fill="#fff6ea"/><circle cx="70" cy="38" r="2.2" fill="#fff6ea"/>`;
  if(c.muzzle) headExtra+=`<ellipse cx="50" cy="57" rx="11" ry="8" fill="${c.muzzle}"/>`;

  // ---------- rosto ----------
  const eye=c.eye||'#3d4a86';
  if(c.bigEyes){ // Keroppi
    face+=`<circle cx="36" cy="30" r="10.5" fill="#fff" ${st}/><circle cx="64" cy="30" r="10.5" fill="#fff" ${st}/>
      <circle cx="37" cy="31" r="4.2" fill="${eye}"/><circle cx="63" cy="31" r="4.2" fill="${eye}"/>`;
  } else {
    const ex = c.id==='cinnamoroll' || c.id==='floquinho' ? 13 : 11.5;
    face+=`<ellipse cx="${50-ex}" cy="49" rx="2.9" ry="3.8" fill="${eye}"/><ellipse cx="${50+ex}" cy="49" rx="2.9" ry="3.8" fill="${eye}"/>`;
    if(eye!=='#ffffff') face+=`<circle cx="${50-ex+1}" cy="47.5" r="1" fill="#fff" opacity=".85"/><circle cx="${50+ex+1}" cy="47.5" r="1" fill="#fff" opacity=".85"/>`;
  }
  const blush=c.blush||'#ffb3c7';
  if(c.id!=='hellokitty' && c.id!=='xodo') face+=`<ellipse cx="30" cy="56" rx="5.5" ry="3.2" fill="${blush}" opacity=".75"/><ellipse cx="70" cy="56" rx="5.5" ry="3.2" fill="${blush}" opacity=".75"/>`;
  if(c.nose) face+=`<ellipse cx="50" cy="54" rx="3.8" ry="2.6" fill="${c.nose}"/>`;
  if(c.snout) face+=`<ellipse cx="50" cy="56" rx="6" ry="4.2" fill="#ff8fa3" ${st}/>`;
  if(c.whiskers) face+=`<path d="M16 47 L27 49 M15 53 L26 53 M17 59 L27 57 M84 47 L73 49 M85 53 L74 53 M83 59 L73 57" stroke="#2d2530" stroke-width="1.8" stroke-linecap="round"/>`;
  switch(c.mouth){
    case 'none': break;
    case 'w': face+=`<path d="M45.5 55 q2.25 2.8 4.5 0 q2.25 2.8 4.5 0" fill="none" stroke="${OUT}" stroke-width="1.7" stroke-linecap="round"/>`; break;
    case 'smirk': face+=`<path d="M44 58 q6 3 12 -1" fill="none" stroke="${OUT}" stroke-width="1.7" stroke-linecap="round"/>`; break;
    case 'smile': face+=`<path d="M45 57 q5 4.2 10 0" fill="none" stroke="${OUT}" stroke-width="1.7" stroke-linecap="round"/>`; break;
    case 'beak': face+=`<path d="M44 54 Q50 52 56 54 Q50 61 44 54Z" fill="${c.beak}" ${st}/>`; break;
  }

  // ---------- acessórios ----------
  if(pAcc) bodyExtra+=`<path d="M35 70 Q50 77 65 70" stroke="${pAcc.color}" stroke-width="4.5" fill="none" stroke-linecap="round"/>`;
  if(pHat){
    acc=`<ellipse cx="50" cy="24" rx="18" ry="5" fill="${pHat.color}" ${st}/><path d="M39 22 L42 10 L58 10 L61 22Z" fill="${pHat.color}" ${st}/><rect x="39" y="18" width="22" height="4" fill="${pHat.trim}"/>`;
  } else {
    const a=c.accColor;
    switch(c.acc){
      case 'bow': acc=`<g transform="translate(71 25) rotate(14)"><ellipse cx="-7.5" cy="0" rx="7.5" ry="5.5" fill="${a}" ${st}/><ellipse cx="7.5" cy="0" rx="7.5" ry="5.5" fill="${a}" ${st}/><circle r="4.2" fill="${a}" ${st}/></g>`; break;
      case 'sailor': bodyExtra+=`<path d="M35 72 L50 82 L65 72 L64 78 L50 87 L36 78Z" fill="${a}" ${st}/>`; acc=`<path d="M38 24 L62 24 L58 14 L42 14Z" fill="#fff" ${st}/><rect x="38" y="21" width="24" height="4" fill="${a}"/>`; break;
      case 'skull': acc=`<circle cx="50" cy="25" r="5.5" fill="${a}" ${st}/><circle cx="48" cy="24.5" r="1.1" fill="#3b3548"/><circle cx="52" cy="24.5" r="1.1" fill="#3b3548"/>`; break;
      case 'beret': acc=`<ellipse cx="50" cy="23" rx="16" ry="7" fill="${a}" ${st}/><path d="M50 16 L52 12" stroke="${a}" stroke-width="2.5" stroke-linecap="round"/>`; break;
      case 'bowtie': bodyExtra+=`<g transform="translate(50 73)"><polygon points="-8,-4 0,0 -8,4" fill="${a}" ${st}/><polygon points="8,-4 0,0 8,4" fill="${a}" ${st}/><circle r="2.5" fill="${a}" ${st}/></g>`; break;
      case 'collar': bodyExtra+=`<path d="M36 71 Q50 77 64 71" stroke="${a}" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="50" cy="77" r="3" fill="#ffd84d" ${st}/>`; break;
      case 'sailorhat': acc=`<ellipse cx="50" cy="23" rx="16" ry="5" fill="${a}" ${st}/><path d="M40 21 L60 21 L57 12 L43 12Z" fill="${a}" ${st}/>`; break;
      case 'flower': acc=`<g transform="translate(70 24)">${[0,72,144,216,288].map(r=>`<ellipse cx="0" cy="-5" rx="3.6" ry="5" transform="rotate(${r})" fill="${a}" stroke="${OUT}" stroke-width="1.3"/>`).join('')}<circle r="3" fill="#ffd147" stroke="${OUT}" stroke-width="1.2"/></g>`; break;
      case 'scarf': bodyExtra+=`<path d="M34 70 Q50 78 66 70 L66 75 Q50 83 34 75Z" fill="${a}" ${st}/>`; break;
      case 'santa': acc=`<path d="M30 30 C36 10 60 6 74 20 C80 26 84 34 86 40 L70 30 C60 26 44 26 30 30Z" fill="${a}" ${st}/><ellipse cx="50" cy="29" rx="22" ry="5" fill="#fff" ${st}/><circle cx="87" cy="41" r="5" fill="#fff" ${st}/>`; break;
      case 'starglasses': face+=['39.5','60.5'].map(x=>`<path transform="translate(${x} 49) scale(.9)" d="M0 -9 l2.6 5.4 5.9 .8 -4.3 4.1 1 5.9 -5.2 -2.8 -5.2 2.8 1 -5.9 -4.3 -4.1 5.9 -.8z" fill="${a}" fill-opacity=".85" stroke="${OUT}" stroke-width="1.4"/>`).join(''); break;
      case 'partyhat': acc=`<path d="M38 26 L52 -2 L64 24Z" fill="${a}" ${st}/><circle cx="52" cy="-2" r="4" fill="#ffd84d" ${st}/>`; break;
      case 'heart': acc=`<path d="M70 30 C62 24 62 14 70 16 C78 14 78 24 70 30Z" transform="translate(0 -4)" fill="${a}" ${st}/>`; break;
      case 'straw': acc=`<ellipse cx="50" cy="26" rx="34" ry="7" fill="${a}" ${st}/><path d="M34 26 C34 10 66 10 66 26Z" fill="${a}" ${st}/>`; break;
      case 'egg': bodyExtra+=`<ellipse cx="50" cy="80" rx="8" ry="10" fill="${a}" ${st}/>`; break;
      case 'diya': bodyExtra+=`<path d="M40 80 Q50 92 60 80 Z" fill="#e07a3c" ${st}/><path d="M50 79 C46 74 50 68 50 66 C52 70 55 74 50 79Z" fill="${a}"/>`; break;
      case 'lotus': acc=`<g transform="translate(50 24)">${[-50,-25,0,25,50].map(r=>`<ellipse cx="0" cy="-7" rx="4.2" ry="8" transform="rotate(${r})" fill="${a}" stroke="${OUT}" stroke-width="1.4"/>`).join('')}<ellipse cx="0" cy="1" rx="10" ry="3" fill="#7fcf8e" stroke="${OUT}" stroke-width="1.4"/></g>`; break;
      case 'bodhileaf': acc=`<path d="M70 32 C60 26 60 12 70 8 C72 4 74 2 74 2 C74 6 78 10 80 14 C84 22 78 30 70 32Z" fill="${a}" ${st}/>`; break;
      case 'pumpkin': bodyExtra+=`<ellipse cx="50" cy="82" rx="9" ry="7.5" fill="${a}" ${st}/>`; break;
    }
  }

  const anim = opts.still ? '' : `<animateTransform attributeName="transform" type="translate" values="0 0;0 -1.6;0 0" dur="1.8s" repeatCount="indefinite"/>`;
  return `<svg viewBox="-6 -6 112 112" xmlns="http://www.w3.org/2000/svg" class="char-svg">
    <ellipse cx="50" cy="98" rx="20" ry="4" fill="#000" opacity=".12"/>
    ${tail}${behind}
    <g>${anim}${ears}${body}${bodyExtra}${feet}${head}${headExtra}${earsFront}${face}${acc}</g>
  </svg>`;
}
