'use strict';
/* ============ ILHAS ============ */
const ISLANDS = [
  { id:'aconchego', name:'Ilha Aconchego', emoji:'🏡', desc:'Casa, rotina e pequenas vitórias do dia a dia', level:1, mark:'📮',
    pal:{ sky1:'#a9dcff', sky2:'#e6f6ff', sea:'#7fd0e8', sea2:'#a8e3f0', sand:'#f6e3b4', ground:'#bfe8a8', ground2:'#a8dc8f', path:'#f3dca8', roof:'#f59ab9', wall:'#fff6ea', door:'#7cc6d6', tree1:'#f8b8d4', tree2:'#9edb8c', flower:'#ffffff' } },
  { id:'saude', name:'Ilha da Saúde', emoji:'💊', desc:'Remédios, água, sono e cuidado com o corpo', level:1, mark:'⛲',
    pal:{ sky1:'#b5ecf0', sky2:'#effdfb', sea:'#74d3d0', sea2:'#a6e9e3', sand:'#f4ecc4', ground:'#b8ecd0', ground2:'#9fe0bd', path:'#f2e6bd', roof:'#7fd6b8', wall:'#ffffff', door:'#f59ab9', tree1:'#c9f2a6', tree2:'#86d6a4', flower:'#ffd1e3' } },
  { id:'auto', name:'Ilha do Autoconhecimento', emoji:'🪞', desc:'Diário, terapia, sentimentos e meditação', level:2, mark:'🔮',
    pal:{ sky1:'#d3c8ff', sky2:'#f6f0ff', sea:'#9eb4f0', sea2:'#c3d0fa', sand:'#efe2f7', ground:'#d9cdf6', ground2:'#c8b9f0', path:'#f4e7f7', roof:'#b49af0', wall:'#fff8ff', door:'#f7b1cf', tree1:'#f3c4ec', tree2:'#b8a6ee', flower:'#fff3a8' } },
  { id:'movimento', name:'Ilha do Movimento', emoji:'🌿', desc:'Caminhadas, exercícios, alongamento e sol', level:3, mark:'🌻',
    pal:{ sky1:'#bfe9ff', sky2:'#fffbe6', sea:'#6ccbe0', sea2:'#9ee0ec', sand:'#fbe7a6', ground:'#c9eb8f', ground2:'#b4e07a', path:'#f7dfa0', roof:'#ffb867', wall:'#fffaf0', door:'#8acb6a', tree1:'#ffe27a', tree2:'#8fd36b', flower:'#ff9fb3' } },
  { id:'estudos', name:'Ilha dos Sonhos', emoji:'📚', desc:'Estudos, metas, trabalho e projetos', level:4, mark:'🔭',
    pal:{ sky1:'#ffd8c2', sky2:'#fff4ea', sea:'#86c9e6', sea2:'#b5def0', sand:'#fde5c8', ground:'#f5dcb4', ground2:'#ecc99a', path:'#fff0d8', roof:'#f08d6e', wall:'#fffaf2', door:'#6fa8dc', tree1:'#ffc59e', tree2:'#a8d98a', flower:'#ffffff' } },
  { id:'lacos', name:'Ilha dos Laços', emoji:'💌', desc:'Amigos, família, amor e gratidão', level:5, mark:'💞',
    pal:{ sky1:'#ffc9d9', sky2:'#fff0f5', sea:'#8fcfe8', sea2:'#bfe4f3', sand:'#fde3e3', ground:'#f9d2df', ground2:'#f3bccf', path:'#fff1e6', roof:'#ff7fa6', wall:'#ffffff', door:'#ffb3c7', tree1:'#ff9fc0', tree2:'#a6dfa0', flower:'#fff7a8' } },
];
const islandById = id => ISLANDS.find(i => i.id === id) || ISLANDS[0];

const PRIORITY = {
  leve:       { label:'Leve',       stars:5,  xp:8 },
  normal:     { label:'Normal',     stars:10, xp:12 },
  importante: { label:'Importante', stars:15, xp:18 },
};
const WEEKDAYS = ['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'];

/* ============ PERSONAGENS (Hello Kitty & Amigos) ============ */
const CHARS = [
  { id:'cinnamoroll', name:'Cinnamoroll', price:0, desc:'O cachorrinho branco das nuvens, com orelhas longas e rabinho enrolado.',
    body:'#ffffff', ears:'floppylong', earColor:'#ffffff', eye:'#4a90e2', blush:'#ffb3c7', acc:'sailor', accColor:'#7ec8e3', mouth:'w' },
  { id:'hellokitty', name:'Hello Kitty', price:40, desc:'A gatinha mais famosa do mundo, com seu lacinho clássico!',
    body:'#ffffff', ears:'pointy', earColor:'#ffffff', inner:'#ffffff', eye:'#2d2530', nose:'#ffd147', whiskers:true, acc:'bow', accColor:'#ff4d6d', overalls:'#5da9e9', mouth:'none' },
  { id:'mymelody', name:'My Melody', price:60, desc:'Coelhinha doce de capuz rosa que adora assar biscoitos.',
    body:'#ffffff', hood:'#ff9ec4', ears:'hoodrabbit', earColor:'#ff9ec4', eye:'#2d2530', nose:'#ffd147', acc:'flower', accColor:'#ffffff', mouth:'smile' },
  { id:'kuromi', name:'Kuromi', price:80, desc:'Cheia de atitude com seu capuz preto e caveirinha rosa.',
    body:'#ffffff', hood:'#3b3548', ears:'jester', earColor:'#3b3548', eye:'#2d2530', nose:'#ff9ec4', acc:'skull', accColor:'#ff85b3', mouth:'smirk' },
  { id:'pompompurin', name:'Pompompurin', price:100, desc:'Golden retriever fofinho que ama pudim e cochilos.',
    body:'#ffe58f', ears:'floppy', earColor:'#ffe58f', eye:'#3a2a20', nose:'#6d4c3d', acc:'beret', accColor:'#7a523c', mouth:'w' },
  { id:'pochacco', name:'Pochacco', price:120, desc:'Cachorrinho curioso que adora caminhar pelas ilhas.',
    body:'#ffffff', ears:'floppy', earColor:'#2d2530', eye:'#2d2530', nose:'#2d2530', acc:'scarf', accColor:'#ff5d7a', mouth:'smile' },
  { id:'keroppi', name:'Keroppi', price:140, desc:'Sapinho alegre que sempre traz boas energias.',
    body:'#9be564', ears:'none', bigEyes:true, eye:'#2d2530', blush:'#ff9ebb', acc:'bowtie', accColor:'#ff5d7a', mouth:'w' },
  { id:'chococat', name:'Chococat', price:160, desc:'Gatinho esperto com anteninhas (bigodes) que captam novidades.',
    body:'#3b3548', ears:'pointy', earColor:'#3b3548', inner:'#d49a6a', eye:'#ffffff', nose:'#8a5a3c', whiskers:true, acc:'collar', accColor:'#5da9e9', mouth:'none' },
  { id:'badtzmaru', name:'Badtz-Maru', price:180, desc:'Pinguim estiloso com topete espetado e coração mole.',
    body:'#3b3548', ears:'spiky', earColor:'#3b3548', face:'#ffffff', beak:'#ffd147', eye:'#2d2530', acc:'none', mouth:'beak' },
  { id:'tuxedosam', name:'Tuxedosam', price:200, desc:'Pinguim elegante de gravata borboleta e chapéu de marinheiro.',
    body:'#9ed8ff', ears:'none', face:'#ffffff', beak:'#ffd147', eye:'#2d2530', acc:'sailorhat', accColor:'#ffffff', mouth:'beak' },

  /* ---- exclusivos de datas especiais ---- */
  { id:'floquinho', name:'Cinnamoroll Natalino', event:'natal', desc:'Cinnamoroll com gorrinho de Natal!',
    body:'#ffffff', ears:'floppylong', earColor:'#ffffff', eye:'#4a90e2', blush:'#ffb3c7', acc:'santa', accColor:'#ff4d6d', mouth:'w' },
  { id:'cintila', name:'Cintila', event:'anonovo', desc:'Ursinha polar que brilha na virada do ano.',
    body:'#ffffff', ears:'round', earColor:'#ffffff', inner:'#e3ecff', eye:'#3d4a86', acc:'starglasses', accColor:'#ffd84d', mouth:'w', blush:'#ffc4dd' },
  { id:'brigadeiro', name:'Purin Aniversário', event:'aniversario', desc:'Pompompurin de festa para o seu aniversário de 2 de junho!',
    body:'#ffe58f', ears:'floppy', earColor:'#ffe58f', eye:'#3a2a20', nose:'#6d4c3d', acc:'partyhat', accColor:'#ff7fa6', mouth:'w' },
  { id:'xodo', name:'Kitty Apaixonada', event:'namorados', desc:'Hello Kitty especial do Dia dos Namorados.',
    body:'#ffd1e0', ears:'pointy', earColor:'#ffd1e0', inner:'#ff8fb3', eye:'#2d2530', nose:'#ffd147', whiskers:true, acc:'heart', accColor:'#ff4d7d', mouth:'none' },
  { id:'milho', name:'Milho', event:'junina', desc:'Porquinho caipira do arraiá.',
    body:'#ffc6cf', ears:'pointy', earColor:'#ffb0bd', inner:'#ff94a8', muzzle:'#ff9fb0', snout:true, eye:'#4a2a30', acc:'straw', accColor:'#f2c95c', mouth:'smile' },
  { id:'ovinho', name:'Ovinho', event:'pascoa', desc:'Coelhinho que traz um ovo pintado.',
    body:'#fff7e8', ears:'rabbit', earColor:'#fff7e8', inner:'#ffc4dd', eye:'#4a3a6e', acc:'egg', accColor:'#9fd3ff', mouth:'w' },
  { id:'dipa', name:'Dipa', event:'diwali', desc:'Pavãozinho que traz a luz do Diwali.',
    body:'#4fb7c9', ears:'crest', earColor:'#2f8fa8', face:'#e8fbff', beak:'#ffb84d', tail:'fan', eye:'#1f3a4a', acc:'diya', accColor:'#ffb84d', mouth:'beak' },
  { id:'gulal', name:'Gulal', event:'holi', desc:'Coelhinha colorida do Holi, festival das cores.',
    body:'#ffffff', ears:'rabbit', earColor:'#ffffff', inner:'#ffd166', splash:true, eye:'#4a3a6e', acc:'none', mouth:'w' },
  { id:'lotus', name:'Lótus', event:'vesak', desc:'Tartaruguinha serena com uma flor de lótus.',
    body:'#9fe0c9', ears:'none', shell:'#5fbf9f', eye:'#1f4a3a', acc:'lotus', accColor:'#ffb3d1', mouth:'smile' },
  { id:'bodhi', name:'Bodhi', event:'bodhi', desc:'Cervinho do parque das gazelas, símbolo de paz.',
    body:'#e8c39a', ears:'pointy', earColor:'#d8a878', inner:'#fff0e0', spots:true, eye:'#3a2a20', acc:'bodhileaf', accColor:'#7fcf6a', mouth:'smile' },
  { id:'bruma', name:'Kuromi Halloween', event:'halloween', desc:'Kuromi pronta para o Dia das Bruxas.',
    body:'#ffffff', hood:'#5a428a', ears:'jester', earColor:'#5a428a', eye:'#2d2530', nose:'#ff9ec4', acc:'pumpkin', accColor:'#ff9a3c', mouth:'smirk' },
  { id:'arcoiris', name:'Arco-íris', event:'criancas', desc:'Unicórnio da criança que mora em você.',
    body:'#ffffff', ears:'horn', earColor:'#ffffff', inner:'#ffc4dd', mane:true, eye:'#4a3a6e', acc:'none', mouth:'w' },
  { id:'gira', name:'Girassol', event:'primavera', desc:'Abelhinha que chega com a primavera.',
    body:'#ffd84d', ears:'antenna', earColor:'#3b3548', stripes:true, wingsBee:true, eye:'#3b3548', acc:'none', mouth:'smile' },
];
const charById = id => CHARS.find(c => c.id === id) || CHARS[0];

/* ============ ROUPAS & SKINS (4 peças por coleção) ============ */
const OUTFIT_SETS = [
  { id:'marinheiro', name:'Pequeno Marinheiro', emoji:'⚓', price:15, desc:'Conjunto náutico azul e branco.',
    hat:{ name:'Quepe Marinheiro', color:'#ffffff', trim:'#63b4d8' },
    top:{ name:'Blusa Marinheiro', color:'#7ec8e3', trim:'#ffffff' },
    acc:{ name:'Lenço Azul', color:'#5aa9e6' },
    shoes:{ name:'Sapatinho Branco', color:'#ffffff' } },
  { id:'nuvens', name:'Correio das Nuvens', emoji:'💌', price:15, desc:'Uniforme rosa pastel de entregas.',
    hat:{ name:'Boné Pastel', color:'#ff9ec4', trim:'#ffffff' },
    top:{ name:'Casaco Rosa', color:'#ffb3d1', trim:'#fff6ea' },
    acc:{ name:'Bolsa Carteiro', color:'#f59ab9' },
    shoes:{ name:'Botinha Rosa', color:'#ff85b3' } },
  { id:'principe', name:'Príncipe do Céu', emoji:'👑', price:20, desc:'Coroa dourada e capa celeste.',
    hat:{ name:'Coroa Dourada', color:'#ffd84d', trim:'#fff3a8' },
    top:{ name:'Túnica Celeste', color:'#9fd3ff', trim:'#ffd84d' },
    acc:{ name:'Capa Real', color:'#7cb8f0' },
    shoes:{ name:'Sapatinho Dourado', color:'#ffd84d' } },
  { id:'sonhos', name:'Bons Sonhos', emoji:'🌙', price:15, desc:'Pijama lilás de estrelinhas.',
    hat:{ name:'Touca de Dormir', color:'#b8a6ee', trim:'#ffd84d' },
    top:{ name:'Pijama Lilás', color:'#cbbcf6', trim:'#ffffff' },
    acc:{ name:'Travesseirinho', color:'#efe9fb' },
    shoes:{ name:'Pantufa Fofa', color:'#b8a6ee' } },
  { id:'paris', name:'Tweed Paris', emoji:'🥐', price:20, desc:'Boina charmosa e cachecol.',
    hat:{ name:'Boina Preta', color:'#3b3548', trim:'#ff9ec4' },
    top:{ name:'Casaquinho Tweed', color:'#d8cfc8', trim:'#3b3548' },
    acc:{ name:'Cachecol Chic', color:'#ff85b3' },
    shoes:{ name:'Botinha Preta', color:'#3b3548' } },
  { id:'rosa', name:'Ateliê Rosa', emoji:'🌹', price:20, desc:'Chapéu elegante com flor.',
    hat:{ name:'Chapéu Ateliê', color:'#3b3548', trim:'#ff6b95' },
    top:{ name:'Vestido Ateliê', color:'#ff9ec4', trim:'#3b3548' },
    acc:{ name:'Laço de Seda', color:'#ff4d7d' },
    shoes:{ name:'Sapatilha Rosa', color:'#ff6b95' } },
  { id:'neve', name:'Boneco de Neve', emoji:'⛄', price:15, desc:'Roupinha quentinha de inverno e Natal!',
    hat:{ name:'Cartola de Neve', color:'#3b3548', trim:'#ff4d6d' },
    top:{ name:'Suéter de Inverno', color:'#ff5d7a', trim:'#ffffff' },
    acc:{ name:'Cachecol Listado', color:'#7fd6b8' },
    shoes:{ name:'Botinha Quente', color:'#c98a6a' } },
  { id:'diwali', name:'Luz de Diwali', emoji:'🪔', price:20, desc:'Traje festivo dourado e turquesa.',
    hat:{ name:'Tiara Dourada', color:'#ffd84d', trim:'#ff7fa6' },
    top:{ name:'Túnica Festiva', color:'#4fb7c9', trim:'#ffd84d' },
    acc:{ name:'Colar de Luz', color:'#ffd84d' },
    shoes:{ name:'Sandália Dourada', color:'#e6b840' } },
  { id:'lotuszen', name:'Jardim de Lótus', emoji:'🪷', price:15, desc:'Traje sereno inspirado no Vesak e na flor de lótus.',
    hat:{ name:'Coroa de Lótus', color:'#ffb3d1', trim:'#7fcf8e' },
    top:{ name:'Túnica Serena', color:'#e6f5ea', trim:'#ffb3d1' },
    acc:{ name:'Flor de Lótus', color:'#ff85b3' },
    shoes:{ name:'Sandália Zen', color:'#9fe0c9' } },
  { id:'bodhipaz', name:'Manto Bodhi', emoji:'🌳', price:15, desc:'Conjunto tranquilo inspirado na árvore da iluminação.',
    hat:{ name:'Chapéu Folha', color:'#9edb8c', trim:'#f2c95c' },
    top:{ name:'Manto da Paz', color:'#f6c270', trim:'#fff6ea' },
    acc:{ name:'Colar Japamala', color:'#c98a6a' },
    shoes:{ name:'Chinelo Natural', color:'#d49e6a' } },
];
const SLOTS = [
  { id:'hat', label:'Chapéu', icon:'🎩' },
  { id:'top', label:'Roupa', icon:'👕' },
  { id:'acc', label:'Acessório', icon:'🎀' },
  { id:'shoes', label:'Sapatos', icon:'👟' },
];
const ALL_PIECES = OUTFIT_SETS.flatMap(s => SLOTS.map(sl => ({
  id: s.id + '_' + sl.id, setId: s.id, setName: s.name, slot: sl.id,
  name: s[sl.id].name, color: s[sl.id].color, trim: s[sl.id].trim || '#fff', price: s.price
})));
const pieceById = id => ALL_PIECES.find(p => p.id === id) || null;

/* ============ DATAS ESPECIAIS ============ */
// Datas lunares (hindus e budistas) variam a cada ano. Valores aproximados — ajuste aqui se precisar.
const LUNAR = {
  shivaratri: { 2026:'2026-02-15', 2027:'2027-03-06', 2028:'2028-02-23' },
  holi:       { 2026:'2026-03-04', 2027:'2027-03-22', 2028:'2028-03-11' },
  magha:      { 2026:'2026-03-03', 2027:'2027-02-20', 2028:'2028-02-10' },
  vesak:      { 2026:'2026-05-01', 2027:'2027-05-20', 2028:'2028-05-09' },
  asalha:     { 2026:'2026-07-29', 2027:'2027-07-18', 2028:'2028-07-06' },
  raksha:     { 2026:'2026-08-28', 2027:'2027-08-17', 2028:'2028-08-05' },
  janmashtami:{ 2026:'2026-09-04', 2027:'2027-08-25', 2028:'2028-08-13' },
  ganesh:     { 2026:'2026-09-14', 2027:'2027-09-04', 2028:'2028-08-23' },
  navaratri:  { 2026:'2026-10-11', 2027:'2027-09-30', 2028:'2028-09-19' },
  diwali:     { 2026:'2026-11-08', 2027:'2027-10-29', 2028:'2028-10-17' },
};

function ymd(d){ return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); }
function D(y,m,d){ return new Date(y, m-1, d); }
function addDays(dt,n){ const x=new Date(dt); x.setDate(x.getDate()+n); return x; }
function parseYmd(s){ const [y,m,d]=s.split('-').map(Number); return new Date(y,m-1,d); }
function easter(y){ // algoritmo de Meeus/Jones/Butcher
  const a=y%19,b=Math.floor(y/100),c=y%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),
  h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451),
  month=Math.floor((h+l-7*m+114)/31),day=((h+l-7*m+114)%31)+1; return D(y,month,day);
}
function nthSunday(y,m,n){ const first=D(y,m,1); const off=(7-first.getDay())%7; return D(y,m,1+off+7*(n-1)); }

/* tag: brasil | hindu | budista | pessoal | mundo — big: evento grande (personagem exclusivo + caixa) */
function buildEvents(y){
  const E=[];
  const add=(id,name,emoji,tag,start,end,o={})=>{ if(start) E.push(Object.assign({ id, key:id+'-'+y, name, emoji, tag, start, end:end||start, year:y, stars:15 }, o)); };
  const lunar=(k)=> LUNAR[k] && LUNAR[k][y] ? parseYmd(LUNAR[k][y]) : null;
  const ea=easter(y);

  // ---- Brasil ----
  add('anonovo','Ano-Novo','🎆','brasil',D(y,1,1),D(y,1,3),{big:true,char:'cintila',stars:50,fx:'🎆✨🥂',quest:'Escrever 3 desejos para este ano',msg:'Ano novo, ilha nova! Que tal escrever seus desejos?'});
  add('carnaval','Carnaval','🎭','brasil',addDays(ea,-50),addDays(ea,-46),{stars:25,fx:'🎭🎊🪅',quest:'Dançar uma música que eu amo',msg:'É Carnaval! Celebre do seu jeito, com leveza.'});
  add('mulher','Dia Internacional da Mulher','💜','brasil',D(y,3,8),D(y,3,9),{fx:'💜🌷',quest:'Agradecer uma mulher importante pra mim',msg:'Um dia para honrar a força das mulheres.'});
  add('pascoa','Páscoa','🐣','brasil',addDays(ea,-2),addDays(ea,1),{big:true,char:'ovinho',stars:40,fx:'🐣🥚🌷',quest:'Fazer algo que me renove',msg:'Páscoa é recomeço. O que renasce em você?'});
  add('indigenas','Dia dos Povos Indígenas','🪶','brasil',D(y,4,19),D(y,4,20),{fx:'🪶🌿',quest:'Aprender algo sobre um povo indígena',msg:'Respeito e memória aos povos originários.'});
  add('tiradentes','Tiradentes','🇧🇷','brasil',D(y,4,21),D(y,4,22),{fx:'🇧🇷',msg:'Feriado! Um descanso também é uma conquista.'});
  add('trabalho','Dia do Trabalho','🛠️','brasil',D(y,5,1),D(y,5,2),{fx:'🛠️✨',quest:'Descansar sem culpa por 30 minutos',msg:'Hoje o trabalho é descansar.'});
  add('maes','Dia das Mães','💐','brasil',nthSunday(y,5,2),addDays(nthSunday(y,5,2),1),{stars:25,fx:'💐🌸',quest:'Mandar uma mensagem carinhosa para minha mãe',msg:'Um abraço para quem cuida.'});
  add('aniversario','Seu Aniversário!','🎂','pessoal',D(y,6,1),D(y,6,4),{big:true,char:'brigadeiro',stars:100,boxes:3,passes:2,fx:'🎂🎈🎉🎁',quest:'Fazer algo só para mim hoje',msg:'Feliz aniversário! 2 de junho é o SEU dia. A ilha inteira está em festa!'});
  add('ambiente','Dia do Meio Ambiente','🌎','mundo',D(y,6,5),D(y,6,6),{fx:'🌎🌱',quest:'Cuidar de uma planta',msg:'Cuidar da natureza é cuidar de si.'});
  add('namorados','Dia dos Namorados','💘','brasil',D(y,6,11),D(y,6,13),{big:true,char:'xodo',stars:40,fx:'💘💗💕',quest:'Fazer um gesto de amor (por alguém ou por mim)',msg:'Amor-próprio também conta! 💗'});
  add('junina','Festa Junina','🌽','brasil',D(y,6,13),D(y,6,30),{big:true,char:'milho',stars:40,fx:'🌽🎉🔥',quest:'Comer uma comida junina',msg:'Olha o arraiá! Bandeirinhas na ilha!'});
  add('corpus','Corpus Christi','⛪','brasil',addDays(ea,60),addDays(ea,61),{fx:'🕊️',msg:'Um dia de pausa e reflexão.'});
  add('amigo','Dia do Amigo','🤝','brasil',D(y,7,20),D(y,7,21),{stars:20,fx:'🤝💛',quest:'Falar com um amigo que eu gosto',msg:'Amizade é ilha que a gente visita sempre.'});
  add('avos','Dia dos Avós','👵','brasil',D(y,7,26),D(y,7,27),{fx:'👵👴',quest:'Lembrar uma memória boa com meus avós',msg:'Raízes que nos sustentam.'});
  add('pais','Dia dos Pais','👔','brasil',nthSunday(y,8,2),addDays(nthSunday(y,8,2),1),{stars:25,fx:'👔💙',quest:'Mandar uma mensagem para meu pai ou alguém que cuida de mim',msg:'Carinho para quem esteve por perto.'});
  add('folclore','Dia do Folclore','🌀','brasil',D(y,8,22),D(y,8,23),{fx:'🌀🌿',quest:'Contar uma lenda brasileira',msg:'Saci, Curupira, Iara... a ilha fica encantada.'});
  add('independencia','Independência do Brasil','🇧🇷','brasil',D(y,9,7),D(y,9,8),{fx:'🇧🇷💚💛',quest:'Fazer algo que me dê mais liberdade',msg:'Independência começa por dentro.'});
  add('primavera','Primavera','🌸','mundo',D(y,9,22),D(y,9,25),{big:true,char:'gira',stars:30,fx:'🌸🌼🐝',quest:'Ver o sol por 10 minutos',msg:'Flores por toda a ilha!'});
  add('criancas','Dia das Crianças','🪁','brasil',D(y,10,12),D(y,10,13),{big:true,char:'arcoiris',stars:40,fx:'🪁🎈🍭',quest:'Brincar de algo como quando eu era criança',msg:'Cuide da criança que mora em você. (E dia de N. Sra. Aparecida)'});
  add('professor','Dia do Professor','🍎','brasil',D(y,10,15),D(y,10,16),{fx:'🍎📚',quest:'Aprender uma coisa nova',msg:'Todo dia a gente aprende algo.'});
  add('halloween','Halloween & Dia do Saci','🎃','brasil',D(y,10,30),D(y,11,1),{big:true,char:'bruma',stars:30,fx:'🎃🦇👻',quest:'Enfrentar um pequeno medo',msg:'Coragem é fazer mesmo com medo.'});
  add('finados','Finados','🕯️','brasil',D(y,11,2),D(y,11,3),{fx:'🕯️🌼',quest:'Lembrar com carinho de quem já se foi',msg:'Saudade é amor que fica.'});
  add('republica','Proclamação da República','🇧🇷','brasil',D(y,11,15),D(y,11,16),{fx:'🇧🇷',msg:'Feriado! Aproveite para descansar.'});
  add('consciencia','Dia da Consciência Negra','✊🏾','brasil',D(y,11,20),D(y,11,21),{fx:'✊🏾💛',quest:'Ler ou ouvir algo de um autor negro',msg:'Memória, resistência e orgulho.'});
  add('natal','Natal','🎄','brasil',D(y,12,1),D(y,12,26),{big:true,char:'floquinho',stars:60,boxes:2,fx:'❄️🎄⭐',quest:'Fazer uma gentileza para alguém',msg:'Feliz Natal! A ilha está coberta de neve e luzinhas.'});
  add('reveillon','Réveillon','🥂','brasil',D(y,12,31),D(y,12,31),{stars:20,fx:'🎆🥂✨',quest:'Listar 3 conquistas do ano',msg:'Último dia do ano! Olhe o quanto você caminhou.'});

  // ---- Hinduísmo ----
  add('sankranti','Makar Sankranti','🪁','hindu',D(y,1,14),D(y,1,15),{fx:'🪁☀️',quest:'Agradecer ao sol e começar algo novo',msg:'O sol inicia sua jornada ao norte. Pipas no céu!',info:'Festival hindu da colheita que marca a entrada do sol em Capricórnio e dias mais longos. Na Índia, as pessoas soltam pipas coloridas, tomam banho de rio e dividem doces de gergelim.'});
  add('shivaratri','Maha Shivaratri','🔱','hindu',lunar('shivaratri'),lunar('shivaratri')&&addDays(lunar('shivaratri'),1),{stars:20,fx:'🔱🌙',quest:'Meditar em silêncio por 10 minutos',msg:'A grande noite de Shiva: silêncio e introspecção.',info:'"A Grande Noite de Shiva": noite dedicada à meditação, cantos e jejum para superar a escuridão interior e cultivar clareza e paz.'});
  add('holi','Holi','🎨','hindu',lunar('holi')&&addDays(lunar('holi'),-1),lunar('holi')&&addDays(lunar('holi'),1),{big:true,char:'gulal',stars:40,fx:'🎨💗💛💚💙',quest:'Vestir uma cor alegre',msg:'Festival das cores! O bem vence, a primavera chega.',info:'O famoso Festival das Cores da Índia! Celebra a chegada da primavera, a vitória do bem e o perdão, com pessoas jogando pós coloridos (gulal) e água umas nas outras.'});
  add('yoga','Dia Internacional do Yoga','🧘','hindu',D(y,6,21),D(y,6,22),{stars:20,fx:'🧘🕉️',quest:'Fazer 10 minutos de yoga ou alongamento',msg:'Corpo, respiração e mente em harmonia.',info:'Prática milenar nascida na Índia que une respiração, postura e meditação para equilibrar corpo e mente.'});
  add('raksha','Raksha Bandhan','🧵','hindu',lunar('raksha'),lunar('raksha')&&addDays(lunar('raksha'),1),{fx:'🧵💛',quest:'Dizer a um irmão(ã) ou amigo o quanto ele importa',msg:'O fio da proteção e do carinho entre irmãos.',info:'Festival hindu do vínculo entre irmãos e pessoas queridas: amarra-se uma pulseirinha de fio (rakhi) no pulso como promessa de proteção e cuidado.'});
  add('janmashtami','Janmashtami','🪈','hindu',lunar('janmashtami'),lunar('janmashtami')&&addDays(lunar('janmashtami'),1),{fx:'🪈🦚',quest:'Ouvir uma música que acalma',msg:'Celebração do nascimento de Krishna, com flauta e alegria.',info:'Celebra o nascimento de Krishna (associado ao amor, à alegria e à flauta). É marcado por músicas, danças e vigílias até a meia-noite.'});
  add('ganesh','Ganesh Chaturthi','🐘','hindu',lunar('ganesh'),lunar('ganesh')&&addDays(lunar('ganesh'),2),{stars:25,fx:'🐘🌺',quest:'Remover um obstáculo pequeno da minha vida',msg:'Celebração de Ganesha, o removedor de obstáculos.',info:'Festa em homenagem a Ganesha, a divindade com cabeça de elefante vista como patrono da sabedoria, dos recomeços e removedor de obstáculos.'});
  add('navaratri','Navaratri & Dussehra','🪔','hindu',lunar('navaratri'),lunar('navaratri')&&addDays(lunar('navaratri'),9),{stars:30,fx:'🌺💃🪔',quest:'Dançar ou fazer algo que me dê energia',msg:'Nove noites celebrando a força divina feminina.',info:'Nove noites dedicadas à energia feminina (Shakti/Durga), celebrando a coragem, a arte e a vitória sobre as dificuldades.'});
  add('diwali','Diwali','🪔','hindu',lunar('diwali')&&addDays(lunar('diwali'),-2),lunar('diwali')&&addDays(lunar('diwali'),2),{big:true,char:'dipa',stars:50,boxes:1,fx:'🪔✨🌟',quest:'Acender uma vela e agradecer',msg:'Festival das luzes: a luz vence a escuridão.',info:'O Festival das Luzes, uma das maiores festas da Índia! Casas são iluminadas com lamparinas de barro (diyas) simbolizando a luz vencendo a escuridão e a sabedoria vencendo a ignorância.'});

  // ---- Budismo & Japão ----
  add('parinirvana','Parinirvana','☸️','budista',D(y,2,15),D(y,2,16),{fx:'☸️🍃',quest:'Refletir sobre impermanência por 5 minutos',msg:'Tudo muda. E tudo bem.',info:'Data budista que lembra a passagem do Buda para o Nirvana final. Convida à reflexão tranquila sobre a impermanência da vida.'});
  add('magha','Magha Puja','🕯️','budista',lunar('magha'),lunar('magha')&&addDays(lunar('magha'),1),{fx:'🕯️🌕',quest:'Praticar uma boa ação hoje',msg:'Dia do Sangha: fazer o bem, evitar o mal, purificar a mente.',info:'Relembra a reunião espontânea de 1.250 discípulos do Buda na lua cheia, resumida em três ideias: evitar o mal, fazer o bem e purificar a mente.'});
  add('hanamatsuri','Hanamatsuri','🌸','budista',D(y,4,8),D(y,4,9),{fx:'🌸🌼',quest:'Levar flores para minha casa',msg:'Festival das flores, celebrando o nascimento do Buda.',info:'Tradição japonesa do "Festival das Flores" que celebra o nascimento do Buda na primavera, com altares enfeitados de flores e chá doce.'});
  add('vesak','Vesak','🪷','budista',lunar('vesak')&&addDays(lunar('vesak'),-1),lunar('vesak')&&addDays(lunar('vesak'),1),{big:true,char:'lotus',stars:50,boxes:1,fx:'🪷🕯️🌕',quest:'Meditar 10 minutos com gratidão',msg:'Nascimento, iluminação e partida do Buda. Paz para todos os seres.',info:'A data mais importante do budismo: celebra na mesma lua cheia o nascimento, a iluminação e a partida do Buda, com lanternas e atos de compaixão.'});
  add('tanabata','Tanabata (Festival das Estrelas)','🎋','budista',D(y,7,7),D(y,7,8),{stars:20,fx:'🎋⭐✨',quest:'Escrever um desejo num papel',msg:'No Japão, as pessoas penduram desejos em galhos de bambu!',info:'Festa tradicional do Japão inspirada na lenda de duas estrelas que se encontram uma vez por ano. As pessoas escrevem desejos em tiras de papel colorido (tanzaku) e penduram em bambus.'});
  add('asalha','Asalha Puja','☸️','budista',lunar('asalha'),lunar('asalha')&&addDays(lunar('asalha'),1),{fx:'☸️🌕',quest:'Ler um ensinamento que me inspire',msg:'O dia em que a Roda do Dharma começou a girar.',info:'Celebra o primeiro ensinamento do Buda após sua iluminação, no Parque das Gazelas — o chamado "Giro da Roda do Dharma".'});
  add('obon','Obon','🏮','budista',D(y,8,13),D(y,8,16),{stars:20,fx:'🏮🕯️',quest:'Honrar meus antepassados com uma lembrança',msg:'Lanternas acesas para lembrar quem veio antes.',info:'Tradição japonesa de respeito e carinho pelos antepassados, com lanternas de papel acesas e danças em comunidade (Bon Odori).'});
  add('bodhi','Dia do Bodhi','🌳','budista',D(y,12,8),D(y,12,9),{big:true,char:'bodhi',stars:40,boxes:1,passes:1,fx:'🌳🍃✨',quest:'Meditar sob uma árvore ou perto de uma planta',msg:'O despertar sob a árvore Bodhi. Que você também desperte.',info:'Lembra o dia em que Sidarta Gautama alcançou a iluminação sentado sob a figueira sagrada (árvore Bodhi), tornando-se o Buda.'});
  return E;
}
const TAG_LABEL = { brasil:'Brasil', hindu:'Hinduísmo', budista:'Budismo', pessoal:'Pessoal', mundo:'Mundo' };

function eventsAround(now=new Date()){
  const y=now.getFullYear();
  return [...buildEvents(y-1), ...buildEvents(y), ...buildEvents(y+1)];
}
function activeEvents(now=new Date()){
  const t=parseYmd(ymd(now));
  return eventsAround(now).filter(e => e.start<=t && t<=e.end).sort((a,b)=>(b.big?1:0)-(a.big?1:0));
}
function upcomingEvents(now=new Date(), n=8){
  const t=parseYmd(ymd(now));
  return eventsAround(now).filter(e => e.start>t).sort((a,b)=>a.start-b.start).slice(0,n);
}
function fmtDate(d){ return d.toLocaleDateString('pt-BR',{day:'2-digit',month:'short'}).replace('.',''); }

/* ============ MENSAGENS ============ */
const LETTERS = [
  'Lembra: você não precisa fazer tudo hoje. Só o próximo passinho.',
  'Tomar seu remédio é um ato de amor por você mesma(o). Tô orgulhoso!',
  'Seus sentimentos são válidos. Escreve um pouquinho no diário hoje?',
  'Beber água também conta como missão cumprida. 💧',
  'Descansar não é preguiça. É manutenção da sua ilha.',
  'Cada tarefa feita afasta um pouquinho da névoa. Olha quanto você já andou!',
  'Você é a pessoa mais importante dessa jornada.',
  'Se hoje está difícil, faça só uma missão leve. Já vale.',
  'Respira fundo comigo: inspira... segura... solta. 🌬️',
  'Conhecer a si mesmo é a maior aventura que existe.',
  'Você não está atrasado(a). Está no seu tempo.',
  'Sorria para você no espelho hoje. Sério! 🪞',
  'Pequenos hábitos constroem grandes ilhas.',
  'Seja gentil com você como seria com um amigo.',
];
const MOODS = [
  { e:'😄', l:'Radiante' }, { e:'🙂', l:'Bem' }, { e:'😐', l:'Neutro' }, { e:'😔', l:'Pra baixo' },
  { e:'😢', l:'Triste' }, { e:'😰', l:'Ansioso(a)' }, { e:'😡', l:'Irritado(a)' }, { e:'😴', l:'Cansado(a)' },
];
const PHRASES = [
  'Bora mais uma missão?', 'Tô aqui com você!', 'Você consegue!', 'Que dia bonito na ilha!', 'Já tomou água hoje?',
  'Orgulho de você!', 'Um passo de cada vez.', 'Respira fundo...', 'Você é incrível!', 'A névoa tá sumindo!',
];

/* ============ ESTUDOS SOBRE O BUDISMO ============ */
const MANTRAS = [
  { id:'mani', title:'Om Mani Padme Hum', trad:'"A joia está no lótus"', desc:'Mantra da compaixão universal (Avalokiteshvara). Ajuda a acalmar a mente e cultivar gentileza por si e pelos outros.' },
  { id:'metta', title:'Sabbe Satta Sukhi Hontu', trad:'"Que todos os seres sejam felizes"', desc:'Prática de Metta (bondade amorosa). Excelente para repetir respirando fundo nos dias difíceis.' },
  { id:'medicine', title:'Tayata Om Bekandze Bekandze Maha Bekandze Radza Samudgate Soha', trad:'Mantra do Buda da Medicina', desc:'Voltado para cura do corpo e da mente — ótimo para recitar ao tomar seus remédios.' },
  { id:'heart', title:'Gate Gate Pāragate Pārasaṃgate Bodhi Svāhā', trad:'"Indo, indo, indo além, até o despertar!"', desc:'Mantra do Sutra do Coração (Prajnaparamita), simbolizando a sabedoria que atravessa o sofrimento.' },
  { id:'homage', title:'Namo Tassa Bhagavato Arahato Sammā Sambuddhassa', trad:'"Homenagem ao Abençoado, Nobre e Perfeitamente Desperto"', desc:'Saudação tradicional recitada antes de estudos e meditações.' },
];
const BUDDHA_CONCEPTS = [
  { t:'Quatro Nobres Verdades', d:'1) Existe sofrimento (dukkha); 2) Ele tem uma origem (apego); 3) É possível cessar o sofrimento; 4) O caminho para isso é o Caminho Óctuplo.' },
  { t:'Nobre Caminho Óctuplo', d:'Compreensão, pensamento, fala, ação, meio de vida, esforço, atenção plena (mindfulness) e concentração corretos.' },
  { t:'Anicca (Impermanência)', d:'Tudo está em constante mudança — tanto os dias difíceis quanto as alegrias. Aceitar isso traz leveza.' },
  { t:'Sati (Atenção Plena)', d:'Estar presente no agora, observando respiração, corpo e pensamentos sem julgamento.' },
];
