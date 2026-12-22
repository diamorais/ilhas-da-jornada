'use strict';
/* Sincronização na nuvem (Supabase, via REST — sem bibliotecas).
   O jogo funciona 100% offline; quando há internet e a nuvem está configurada,
   o progresso é enviado/baixado automaticamente. */
const Sync = {
  status: 'off', timer: null, busy: false,
  cfg(){
    const c = S.sync || {}, g = window.APP_CONFIG || {};
    return { url:(c.url || g.supabaseUrl || '').trim().replace(/\/+$/,''), key:(c.key || g.supabaseKey || '').trim(), code:(c.code || '').trim() };
  },
  enabled(){ const c=this.cfg(); return !!(c.url && c.key && c.code); },
  headers(){ const c=this.cfg(); return { apikey:c.key, Authorization:'Bearer '+c.key, 'x-jornada-code':c.code }; },
  setStatus(s){ this.status=s; const el=document.getElementById('syncDot'); if(el){ el.dataset.s=s; el.title={off:'Nuvem desligada',ok:'Sincronizado',busy:'Sincronizando…',err:'Sem conexão — salvo no aparelho',offline:'Offline — salvo no aparelho'}[s]||''; } },
  async fetchRemote(){
    const c=this.cfg();
    const r=await fetch(`${c.url}/rest/v1/saves?id=eq.${encodeURIComponent(c.code)}&select=data,updated_at`, { headers:this.headers(), cache:'no-store' });
    if(!r.ok) throw new Error('HTTP '+r.status+' '+(await r.text()));
    const rows=await r.json(); return rows[0] || null;
  },
  async pull(silent){
    if(!this.enabled()) return this.setStatus('off');
    if(!navigator.onLine) return this.setStatus('offline');
    try{
      this.setStatus('busy');
      const row=await this.fetchRemote();
      if(row && row.data && (row.data.updatedAt||0) > (S.updatedAt||0)){
        const keep=S.sync; S=migrate(row.data); S.sync=keep;
        localStorage.setItem(STORE_KEY, JSON.stringify(S));
        renderAll(); if(!silent) toast('☁️ Progresso atualizado da nuvem');
      } else if(!row || (row.data.updatedAt||0) < (S.updatedAt||0)) { await this.push(); }
      this.setStatus('ok');
    }catch(e){ console.warn(e); this.setStatus('err'); }
  },
  async push(){
    if(!this.enabled()) return this.setStatus('off');
    if(!navigator.onLine) return this.setStatus('offline');
    if(this.busy){ this.schedulePush(); return; }
    this.busy=true;
    try{
      this.setStatus('busy'); const c=this.cfg();
      const r=await fetch(`${c.url}/rest/v1/saves`, { method:'POST',
        headers:Object.assign({ 'Content-Type':'application/json', Prefer:'resolution=merge-duplicates,return=minimal' }, this.headers()),
        body:JSON.stringify({ id:c.code, data:S, updated_at:new Date().toISOString() }) });
      if(!r.ok) throw new Error('HTTP '+r.status+' '+(await r.text()));
      this.setStatus('ok');
    }catch(e){ console.warn(e); this.setStatus('err'); }
    finally{ this.busy=false; }
  },
  schedulePush(){ if(!this.enabled()) return; clearTimeout(this.timer); this.timer=setTimeout(()=>this.push(), 1200); },
  newCode(){ const a='abcdefghjkmnpqrstuvwxyz23456789'; let s=''; const r=crypto.getRandomValues(new Uint32Array(16)); for(let i=0;i<16;i++){ s+=a[r[i]%a.length]; if(i%4===3 && i<15) s+='-'; } return s; },
};
window.addEventListener('online', ()=>Sync.pull(true));
window.addEventListener('offline', ()=>Sync.setStatus('offline'));
document.addEventListener('visibilitychange', ()=>{ if(document.visibilityState==='visible') Sync.pull(true); });
