# Implementação de Escolas de Maputo

## O que foi adicionado

### 1. Base de dados de escolas (120+ escolas)
- Arquivo: `src/web/lib/schools.ts`
- Contém todas as escolas de Maputo da lista fornecida
- Escolas organizadas alfabeticamente

### 2. Página dedicada a Escolas (`/escolas`)
- URL: `http://localhost:3642/escolas`
- Funcionalidades:
  - **Pesquisa em tempo real**: Digita o nome da escola para filtrar
  - **Visualização expandível**: Clica numa escola para ver opções
  - **Orçamento direto**: Botão para enviar mensagem WhatsApp com a escola pré-preenchida
  - **Estatísticas**: Mostra quantas escolas correspondem à pesquisa
  - **Design responsivo**: Funciona perfeitamente em mobile e desktop

### 3. Integração na navegação
- Adicionado "Escolas" ao BottomNav (menu inferior)
- Ícone: Prédio/Building
- Acessível diretamente de qualquer página

### 4. Destaque na Homepage
- Card "Parcerias Escolares" com dois botões:
  - "Procurar Escola" → leva a `/escolas`
  - "Contacto" → abre WhatsApp direto

## Como funciona

1. **Cliente visita a loja**
   - Vê a promoção "Parcerias Escolares" na home
   - Clica em "Procurar Escola"

2. **Página de Escolas (`/escolas`)**
   - Pesquisa a sua escola pelo nome
   - Clica para expandir e ver o botão de orçamento
   - Clica em "Solicitar Orçamento"

3. **WhatsApp**
   - Abre automaticamente com mensagem pré-preenchida
   - Ex: "Olá! Sou da escola *Josina Machel High School* e gostaria de solicitar um orçamento de uniformes."
   - Admin responde e trata do orçamento personalizado

## Arquivos modificados/criados

### Novos arquivos
- `src/web/lib/schools.ts` — Lista de 120 escolas
- `src/web/pages/schools.tsx` — Página de escolas com pesquisa

### Arquivos modificados
- `src/web/app.tsx` — Route já existia para `/escolas`
- `src/web/components/BottomNav.tsx` — Adicionado ícone "Escolas"
- `src/web/pages/index.tsx` — Atualizado CTA "Parcerias Escolares"

## Features implementadas

✅ 120+ escolas de Maputo  
✅ Pesquisa por nome (case-insensitive)  
✅ Design intuitivo com expandible cards  
✅ Integração WhatsApp com contexto automático  
✅ Responsivo mobile/desktop  
✅ Acesso rápido pelo menu inferior  
✅ Link na homepage  
✅ SEO: título de página "Escolas — Zero Graus"  
✅ Mensagens pré-formatadas ao admin  

## Próximos passos opcionais

- [ ] Analytics: Rastrear quantos cliques vêm de `/escolas`
- [ ] CRM: Guardar emails de escolas interessadas
- [ ] Admin dashboard: Mostrar estatísticas de escolas contatadas
- [ ] Exportar lista de escolas em CSV
- [ ] Filtros adicionais: por distrito, tipo de escola, etc.
