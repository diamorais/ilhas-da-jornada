# Como sincronizar entre o iPhone 14 e o Windows

O **Ilhas da Jornada** funciona **100% offline** (salvo no próprio aparelho).  
Se você quiser que o progresso sincronize automaticamente pela internet entre o seu **iPhone 14** e o **Windows**, siga os passos abaixo usando o **Supabase** (plano gratuito).

---

## 1. Criar o projeto gratuito no Supabase
1. Acesse [supabase.com](https://supabase.com) e crie uma conta gratuita.
2. Clique em **New project**, dê um nome (ex.: `ilhas-da-jornada`), escolha uma senha e selecione a região mais próxima (ex.: São Paulo).

## 2. Criar a tabela `saves`
No menu esquerdo do Supabase, abra **SQL Editor**, cole o código abaixo e clique em **Run**:

```sql
create table if not exists public.saves (
  id text primary key,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.saves enable row level security;

create policy "Acesso pelo codigo da jornada"
on public.saves
for all
using (id = coalesce(current_setting('request.headers', true)::json->>'x-jornada-code', ''))
with check (id = coalesce(current_setting('request.headers', true)::json->>'x-jornada-code', ''));
```

## 3. Copiar o endereço e a chave pública
No Supabase, vá em **Project Settings → API** e copie:
- **Project URL** (algo como `https://abcdxyz.supabase.co`)
- **anon / public key** (ou **publishable key**)

## 4. Colocar no jogo
Você pode fazer de **um** destes dois jeitos:
- **Direto no app:** abra **⚙️ Ajustes → ☁️ Sincronizar iPhone ⇄ Windows**, cole a URL e a chave, clique em **🎲 Gerar código** (ou crie um código seu) e clique em **Conectar**. Use o **mesmo código** nos dois aparelhos.
- **No arquivo `config.js`:** se você hospedar o jogo online (ex.: GitHub Pages, Vercel ou Cloudflare Pages), preencha `supabaseUrl` e `supabaseKey` em `config.js` para não precisar digitar nos aparelhos — aí só precisa colocar o mesmo código da jornada.
