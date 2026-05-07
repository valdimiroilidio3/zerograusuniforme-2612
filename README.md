# 🎒 Zero Graus — Uniformes & Equipamentos

Loja online moderna para uniformes escolares, profissionais e equipamento de segurança em Moçambique.

**Status:** ✅ Pronto para Lançamento (5 de Maio, 2026)

---

## 🚀 Features Principais

### 👥 Cliente
- ✅ Catálogo completo com filtros por categoria
- ✅ Busca em tempo real
- ✅ Carrinho persistente (localStorage)
- ✅ Checkout integrado com WhatsApp
- ✅ Rastreamento de encomendas em tempo real
- ✅ Página de **Personalizados** para bordados/estampagens
- ✅ Hero slideshow com 7 slides (5.5s cada)
- ✅ Responsivo (mobile, tablet, desktop)

### 👨‍💼 Admin
- ✅ Painel de controle completo
- ✅ Gestão de encomendas (criar, editar, cancelar)
- ✅ Gestão de personalizados (bordados/estampagens)
- ✅ Upload de imagens (R2 Storage)
- ✅ Alteração de estado de encomenda
- ✅ Notificações via WhatsApp
- ✅ Relatórios e estatísticas

### 🛒 Pedidos
- ✅ Tamanhos oficiais (Kids: nr4–nr16, Adultos: XS–XXL)
- ✅ Bordado integrado (escolher escola ou escrever)
- ✅ Upload de imagens de referência
- ✅ Rastreamento público

---

## 🛠 Tech Stack

**Frontend:**
- React 18 + TypeScript
- Vite (bundler)
- Tailwind CSS
- Zustand (state management)
- Wouter (routing)

**Backend:**
- Hono (API framework)
- Cloudflare D1 (Database)
- Cloudflare R2 (File storage)
- Drizzle ORM (Database client)

**Deploy:**
- Vercel (recomendado) ou Cloudflare Pages

---

## 📦 Instalação Local

### Requisitos
- Node.js 24+
- Bun (gestor de pacotes)

### Setup
```bash
# Clonar repositório
git clone <seu-repo>
cd zero-graus

# Instalar dependências
bun install

# Copiar env template
cp .env.example .env.local

# Editar .env.local com suas credenciais
nano .env.local

# Iniciar dev server
bun dev
```

**Acesso:**
- Frontend: http://localhost:3642
- Admin: http://localhost:3642/admin (login com admin/password)
- API: http://localhost:3642/api

---

## 📁 Estrutura de Pastas

```
zero-graus/
├── src/
│   ├── api/                      # Backend (Hono)
│   │   ├── index.ts              # Endpoints (checkout, orders, etc)
│   │   ├── database/
│   │   │   └── schema.ts         # Tabelas DB (D1)
│   │   └── routes/               # (grouping futura)
│   │
│   └── web/                      # Frontend (React)
│       ├── pages/
│       │   ├── index.tsx          # Home com hero
│       │   ├── products.tsx       # Loja
│       │   ├── product-detail.tsx # Detalhe + bordado
│       │   ├── cart.tsx           # Carrinho + checkout
│       │   ├── rastrear.tsx       # Rastreamento
│       │   ├── personalizados.tsx # Pedidos customizados
│       │   ├── schools.tsx        # Bordado para escolas
│       │   ├── admin-*.tsx        # Painel admin
│       │   └── ...
│       ├── components/
│       │   ├── ProductCard.tsx
│       │   ├── Navbar.tsx
│       │   ├── BottomNav.tsx
│       │   └── ...
│       ├── lib/
│       │   ├── api.ts             # Tipos + funções API
│       │   ├── store.ts           # Zustand (cart)
│       │   ├── data.ts            # Dados estáticos
│       │   ├── sizes.ts           # Sistema de tamanhos
│       │   ├── schools.ts         # Lista de escolas
│       │   └── useSEO.ts          # SEO hooks
│       └── main.tsx
│
├── public/                        # Imagens estáticas
│   ├── logo.png
│   ├── hero-*.jpg                 # Hero slides
│   ├── cat-*.jpg                  # Categorias
│   ├── prod-*.jpg                 # Produtos
│   └── shirt-*.jpg                # Cores de camisa
│
├── wrangler.toml                  # Cloudflare config
├── vite.config.ts                 # Vite config
├── tsconfig.json
├── package.json
├── DEPLOYMENT.md                  # Guia de deploy
└── README.md                       # Este arquivo
```

---

## 🗄️ Database Schema

### Orders
```sql
CREATE TABLE orders (
  id TEXT PRIMARY KEY,           -- ZG-XXXXX
  customer TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT DEFAULT '',
  address TEXT NOT NULL,
  products TEXT NOT NULL,        -- JSON array
  total REAL NOT NULL,
  status TEXT DEFAULT 'pending', -- pending, confirmed, delivered, cancelled
  payment TEXT DEFAULT 'M-Pesa',
  notes TEXT,
  created_at TEXT NOT NULL
)
```

### Custom Orders (Bordados)
```sql
CREATE TABLE custom_orders (
  id TEXT PRIMARY KEY,           -- co-XXXXX
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT DEFAULT '',
  institution TEXT,              -- Escola/empresa
  type TEXT DEFAULT 'bordado',   -- bordado, estampagem, institucional, massa
  description TEXT,
  quantity INTEGER DEFAULT 1,
  images TEXT DEFAULT '[]',      -- JSON array de URLs R2
  status TEXT DEFAULT 'pending', -- pending, reviewing, approved, done, cancelled
  notes TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
)
```

### Products
```sql
CREATE TABLE products (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  price REAL NOT NULL,
  image TEXT,
  images TEXT DEFAULT '[]',      -- JSON array
  category TEXT DEFAULT 'escolar',
  sizes TEXT NOT NULL,           -- JSON: ["nr4", "nr6", ..., "XS", "S", ...]
  colors TEXT DEFAULT '[]',      -- JSON
  rating REAL DEFAULT 4.5,
  reviews INTEGER DEFAULT 0,
  in_stock BOOLEAN DEFAULT true,
  featured BOOLEAN DEFAULT false,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
)
```

---

## 🔐 Autenticação Admin

### Login
1. Navegar para `/admin/login`
2. Email: `admin`
3. Password: (configurado em `.env.local` → `ADMIN_PASSWORD`)

### JWT Token
- Armazenado em `localStorage` chave `zg_token`
- Expira após 24h
- Enviado em header: `Authorization: Bearer <token>`

---

## 📞 Endpoints API

### Public
```bash
GET  /api/settings                    # Configurações site
GET  /api/products                    # Listar produtos
GET  /api/products/:id                # Detalhe produto
GET  /api/orders/:id                  # Rastrear encomenda
POST /api/checkout                    # Criar encomenda
POST /api/upload                      # Upload arquivo (R2)
```

### Admin (Protegido com JWT)
```bash
GET    /api/orders                    # Listar encomendas
POST   /api/orders                    # Criar encomenda
PUT    /api/orders/:id                # Atualizar estado
DELETE /api/orders/:id                # Eliminar encomenda

GET    /api/custom-orders             # Listar personalizados
PUT    /api/custom-orders/:id         # Atualizar status
DELETE /api/custom-orders/:id         # Eliminar

GET    /api/admin/verify              # Verificar token
PUT    /api/settings                  # Editar configurações
```

---

## 🎨 Tamanhos Oficiais

### Crianças (Kids)
- `nr4` — 3–4 anos
- `nr6` — 5–6 anos
- `nr8` — 7–8 anos
- `nr10` — 9–10 anos
- `nr12` — 11–12 anos
- `nr14` — 13–14 anos
- `nr16` — 15–16 anos

### Adultos (Adults)
- `XS`, `S`, `M`, `L`, `XL`, `XXL`

---

## 📱 Responsividade

- **Mobile:** 320px–480px
- **Tablet:** 481px–1024px
- **Desktop:** 1025px+

Testado em:
- iPhone 12, 14, 15
- iPad (7ª–10ª geração)
- Samsung Galaxy S20, S21, A50
- Chrome, Safari, Firefox

---

## 🚀 Deploy

### Vercel (Recomendado)
```bash
# Instalar CLI
npm i -g vercel

# Deploy (produção)
vercel --prod
```

### Cloudflare Pages
```bash
# Instalar CLI
npm i -g wrangler

# Deploy
wrangler deploy
```

Ver `DEPLOYMENT.md` para instruções detalhadas.

---

## 📊 Performance

- **Lighthouse:** 90+ (Performance, SEO, Accessibility)
- **Core Web Vitals:** Green
- **Build size:** ~150KB (gzip)
- **First load:** <2s (mobile 4G)

---

## 🐛 Troubleshooting

### Erro: "Cannot read property 'DB' of undefined"
Falta variável `DB` em `.env.local`. Copiar de Cloudflare D1.

### Imagens não aparecem no R2
Verificar se bucket R2 existe e está configurado em `wrangler.toml`.

### Checkout não envia WhatsApp
Verificar:
1. Número em `.env.local` (formato: `+258848304000`)
2. Cliente tem WhatsApp ativo
3. Número do cliente válido

### Admin login não funciona
1. Limpar `localStorage` → `zg_token`
2. Verificar `ADMIN_PASSWORD` em `.env.local`
3. Resetar navegador cache

---

## 📝 Roadmap Futuro

- [ ] Email automático ao cliente (confirmação, rastreamento)
- [ ] Integração M-Pesa real
- [ ] Dashboard admin com gráficos (vendas, trending)
- [ ] Sistema de cupons/desconto
- [ ] Avaliações de clientes
- [ ] Chat suporte em tempo real
- [ ] Multi-idioma (EN, PT)
- [ ] App nativa (React Native)

---

## 👨‍💻 Desenvolvimento

### Branches
- `main` — Produção
- `staging` — Testes pré-launch
- `develop` — Development

### Commits
Usar conventional commits:
```
feat: adicionar novo feature
fix: corrigir bug
docs: atualizar documentação
refactor: refatorar código
```

### Testing
```bash
# Testes de tipo
bun tsc --noEmit

# Testes unitários (futura)
bun test
```

---

## 📄 Licença

Propriedade de **Zero Graus Moçambique, Lda.**  
Todos os direitos reservados © 2026.

---

## 📞 Contacto

- **Website:** https://zero-graus.co.mz
- **Email:** info@zerograus.co.mz
- **WhatsApp:** +258 84 830 4000
- **Instagram:** @zerograusmo
- **Localização:** Maputo, Moçambique

---

**Desenvolvido com ❤️ em Maputo**  
**Última atualização:** 7 de Maio, 2026
