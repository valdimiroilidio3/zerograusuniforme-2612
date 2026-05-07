# Zero Graus — Deployment Guide

## 1. PRÉ-REQUISITOS

### Tecnologias
- Node.js 24+
- Bun (gestor de pacotes)
- Cloudflare D1 (DB) + R2 (Storage)
- Vercel ou Cloudflare Pages (Deploy)

### Contas Necessárias
- [ ] GitHub account
- [ ] Cloudflare account (D1, R2, KV)
- [ ] Vercel account (ou similar)
- [ ] WhatsApp Business API (para notificações)
- [ ] Email SMTP (Gmail, SendGrid, etc.)
- [ ] M-Pesa (ou similar - para pagamentos)

---

## 2. CONFIGURAÇÃO LOCAL

### 2.1 Clonar & Setup
```bash
git clone <repo>
cd zero-graus
bun install
```

### 2.2 Variáveis de Ambiente
```bash
cp .env.example .env.local
```

Editar `.env.local` com:
- `ADMIN_PASSWORD` — senha do painel admin
- `WHATSAPP_NUMBER` — número WhatsApp para notificações
- Email SMTP credentials (opcional, para confirmações)
- M-Pesa credentials (opcional)

### 2.3 Dev Server
```bash
bun dev
```

- Frontend: http://localhost:3642
- API: http://localhost:3642/api

---

## 3. DATABASE

### 3.1 D1 Setup (Cloudflare)
```bash
npx wrangler d1 create zero-graus-db
```

Copiar connection string para `.env.local`:
```
DB=<connection_string>
```

### 3.2 Migrations Automáticas
Ao fazer qualquer request à API, as tabelas são criadas automaticamente:
- `orders` — encomendas normais
- `custom_orders` — bordados/personalizados
- `products` — catálogo
- `categories` — categorias
- `users` — clientes registados
- `settings` — configurações do site

---

## 4. STORAGE (R2)

### 4.1 Bucket Setup
```bash
npx wrangler r2 bucket create zero-graus-uploads
```

Configurar em `wrangler.toml`:
```toml
[[env.production.r2_buckets]]
binding = "BUCKET"
bucket_name = "zero-graus-uploads"
```

### 4.2 Upload de Imagens
Cobre automaticamente via:
- POST `/api/upload` — upload cliente
- Admin imagens de produtos

---

## 5. AUTENTICAÇÃO ADMIN

### 5.1 Login
- URL: `https://zero-graus.co.mz/admin/login`
- Email: `admin`
- Password: (a configurada em `ADMIN_PASSWORD`)

### 5.2 Segurança
- JWT token armazenado em `localStorage`
- Token expira após 24h (implementar refresh)
- Todos os endpoints protegidos validam token

---

## 6. NOTIFICAÇÕES

### 6.1 WhatsApp (Admin)
Quando cliente faz checkout:
1. Encomenda guardada na DB com status `pending`
2. WhatsApp enviado ao admin com detalhes
3. Admin atualiza estado no painel
4. Cliente pode rastrear em `/rastrear/:ref`

### 6.2 Email (Cliente) — TODO
Implementar após deploy inicial:
```
POST /api/send-email
{
  "to": "cliente@email.com",
  "subject": "Encomenda recebida",
  "template": "order-confirmation",
  "data": { orderId, total, ... }
}
```

---

## 7. CHECKOUT & PAGAMENTO

### 7.1 Fluxo Atual (WhatsApp-first)
1. Cliente adiciona ao carrinho
2. Clica "Finalizar"
3. Preenche dados (nome, telefone, morada)
4. WhatsApp abre automaticamente com resumo
5. Cliente envia confirmação
6. Admin confirma no painel

### 7.2 M-Pesa (Futuro)
Endpoints já existem no API, mas sem integração real:
- POST `/checkout` — salva order
- GET `/orders/:id` — rastreia

Para integrar M-Pesa:
1. Registar callback URL em M-Pesa portal
2. Validar signature em `app.post('/mpesa-callback', ...)`
3. Atualizar status de `pending` → `confirmed`

---

## 8. DEPLOY

### 8.1 Vercel (Recomendado)

```bash
# Build
bun run build

# Deploy
vercel deploy --prod
```

**Env vars no Vercel:**
- `ADMIN_PASSWORD`
- `WHATSAPP_NUMBER`
- `DB` (Cloudflare D1 binding)
- `BUCKET` (R2 binding)
- Email/M-Pesa keys (se aplicável)

### 8.2 Cloudflare Pages
```bash
# Instalar CLI
npm install -g wrangler

# Deploy
wrangler deploy
```

Editar `wrangler.toml`:
```toml
[env.production]
name = "zero-graus-prod"
routes = [
  { pattern = "https://zero-graus.co.mz/*", zone_name = "zero-graus.co.mz" }
]
d1_databases = [{ binding = "DB", database_id = "..." }]
r2_buckets = [{ binding = "BUCKET", bucket_name = "zero-graus-uploads" }]
```

---

## 9. DNS & DOMÍNIO

### 9.1 Registar Domínio
- Registar `zero-graus.co.mz` em registador local ou internacional

### 9.2 Apontar para Deployment
Se Vercel:
```
CNAME zero-graus.co.mz → cname.vercel.com
```

Se Cloudflare Pages:
```
NS → Cloudflare nameservers
```

### 9.3 SSL
Automático via Vercel/Cloudflare (certificado Let's Encrypt)

---

## 10. CHECKLIST PRE-LAUNCH

### Backend
- [ ] D1 database criado e testado
- [ ] R2 bucket configurado
- [ ] Variáveis de env em `.env.local` (local)
- [ ] Variáveis de env em Vercel/Cloudflare (prod)
- [ ] WhatsApp notifications a funcionar
- [ ] Checkout endpoint testado (POST /checkout)
- [ ] Rastreamento testado (GET /orders/:id)

### Frontend
- [ ] Home page com hero slideshow (7 slides, 5.5s)
- [ ] Loja com filtros e busca
- [ ] Carrinho com checkout flow
- [ ] Página de rastreamento funcional
- [ ] Painel admin listando encomendas
- [ ] Painel admin para personalizados
- [ ] Responsivo em mobile/tablet/desktop

### Deploy
- [ ] Build otimizado (sem erros)
- [ ] Env vars configurados em produção
- [ ] DNS apontando correto
- [ ] HTTPS/SSL ativo
- [ ] Performance (Lighthouse > 80)

### Marketing
- [ ] Analytics Google (opcional)
- [ ] Open Graph meta tags
- [ ] Sitemap.xml
- [ ] Robots.txt

---

## 11. PÓS-LAUNCH

### Monitoramento
- [ ] Sentry ou similar (error tracking)
- [ ] Logs de checkout
- [ ] Status página de API

### Melhorias Futuras
- [ ] Email automático ao cliente (confirmação, rastreamento)
- [ ] Integração M-Pesa real
- [ ] Dashboard analytics (vendas por produto, por data)
- [ ] Sistema de cupons/descontos
- [ ] Feedback de clientes
- [ ] Multi-língua (EN, PT)

---

## 12. CONTATOS & SUPORTE

### Admin
- Painel: `https://zero-graus.co.mz/admin`
- Email: `info@zero-graus.co.mz`
- WhatsApp: `+258 84 830 4000`

### Clientes
- FAQ: `/` (home)
- Contacto: `/contacto`
- WhatsApp: Botão flutuante (FAB) em todas as páginas

---

**Last Updated:** May 7, 2026  
**Status:** Ready for launch ✓
