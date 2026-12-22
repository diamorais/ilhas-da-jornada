'use strict';
/* Ícones 3D kawaii estilo Hello Kitty Island Adventure */
const KAWAII_ICONS = {
  explore: `<img src="assets/icons/explore.png" alt="Explorar" class="k-ico">`,
  quests: `<img src="assets/icons/quests.png" alt="Missões" class="k-ico">`,
  boxes: `<img src="assets/icons/boxes.png" alt="Caixas" class="k-ico">`,
  bag: `<img src="assets/icons/bag.png" alt="Livros" class="k-ico">`,
  outfits: `<img src="assets/icons/outfits.png" alt="Roupas" class="k-ico">`,
  fly: `<svg viewBox="0 0 64 64" class="k-ico">
    <defs>
      <radialGradient id="gWing" cx=".5" cy=".3" r=".7"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#ffdce8"/></radialGradient>
      <linearGradient id="gGold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe885"/><stop offset="1" stop-color="#e5a935"/></linearGradient>
      <radialGradient id="gGem" cx=".4" cy=".3" r=".7"><stop offset="0" stop-color="#c4f2ff"/><stop offset="1" stop-color="#5ab4e6"/></radialGradient>
    </defs>
    <path d="M16 33 C4 25 4 14 14 16 C18 18 22 24 22 30 C16 34 10 34 16 33Z" fill="url(#gWing)" stroke="#df8eb0" stroke-width="2"/>
    <path d="M48 33 C60 25 60 14 50 16 C46 18 42 24 42 30 C48 34 54 34 48 33Z" fill="url(#gWing)" stroke="#df8eb0" stroke-width="2"/>
    <path d="M32 52 L17 37 C12 31 15 20 24 21 C28 21 31 24 32 27 C33 24 36 21 40 21 C49 20 52 31 47 37 Z" fill="url(#gGold)" stroke="#b87b1a" stroke-width="2"/>
    <path d="M32 46 L21 35 C18 31 20 24 26 25 C29 25 31 27 32 29 C33 27 35 25 38 25 C44 24 46 31 43 35 Z" fill="url(#gGem)" stroke="#3e86b8" stroke-width="1.5"/>
    <path d="M32 38 C28 35 28 31 32 32.5 C36 31 36 35 32 38Z" fill="#ff7fa6"/>
    <path d="M25 17 C22 12 28 11 32 16 C36 11 42 12 39 17 Z" fill="#ff85b3" stroke="#b84a70" stroke-width="1.6"/>
  </svg>`,
  star: `<svg viewBox="0 0 32 32" class="k-sm"><path d="M16 2 l4.2 8.6 9.5 1.4 -6.9 6.7 1.6 9.4 -8.4 -4.4 -8.4 4.4 1.6 -9.4 -6.9 -6.7 9.5 -1.4z" fill="#ffd84d" stroke="#d99a26" stroke-width="2" stroke-linejoin="round"/></svg>`,
  letter: `<svg viewBox="0 0 32 32" class="k-sm"><rect x="4" y="7" width="24" height="18" rx="4" fill="#ffe8d6" stroke="#c98a7a" stroke-width="2"/><path d="M5 9 L16 17 L27 9" fill="none" stroke="#c98a7a" stroke-width="2"/><path d="M16 20 C14 18 14 15 16 16 C18 15 18 18 16 20Z" fill="#ff6b95"/></svg>`,
  settings: `<svg viewBox="0 0 32 32" class="k-sm"><line x1="6" y1="11" x2="26" y2="11" stroke="#7a647e" stroke-width="2.6" stroke-linecap="round"/><circle cx="12" cy="11" r="3.5" fill="#fff" stroke="#7a647e" stroke-width="2.2"/><line x1="6" y1="21" x2="26" y2="21" stroke="#7a647e" stroke-width="2.6" stroke-linecap="round"/><circle cx="20" cy="21" r="3.5" fill="#fff" stroke="#7a647e" stroke-width="2.2"/></svg>`,
  map: `<svg viewBox="0 0 36 36" class="k-sm" style="width:30px;height:30px"><polygon points="3,8 13,4 23,8 33,4 33,28 23,32 13,28 3,32" fill="#e6f5c9" stroke="#9ec47a" stroke-width="2" stroke-linejoin="round"/><polygon points="13,4 23,8 23,32 13,28" fill="#bfe8a8"/><circle cx="18" cy="17" r="4" fill="#ff6b95" stroke="#fff" stroke-width="1.5"/></svg>`,
};
document.querySelectorAll('[data-kicon]').forEach(el => {
  if (KAWAII_ICONS[el.dataset.kicon]) el.innerHTML = KAWAII_ICONS[el.dataset.kicon];
});
