# SmartLocker Web Dashboard

Frontend web moderno para gerenciamento, monitoramento em tempo real e auditoria do **Smart Locker (Armário Inteligente)**.

Desenvolvido em **React**, **TypeScript**, **Vite** e estilizado com **Tailwind CSS**. Comunica-se com a API REST do SmartLocker através de requisições autenticadas por Bearer Token.

---

## 🚀 Funcionalidades

- **Conexão e Autenticação do Armário (`/dashboard/autenticar`):**
  - Formulário com máscara de MAC opcional (suporta `AA:BB:...`, `AA-BB-...` e digitação livre);
  - Armazenamento de sessão e token de acesso Bearer em `localStorage`;
  - Redirecionamento automático e limpeza de cache caso a sessão expire (HTTP 401).
- **Painel Principal & Telemetria em Tempo Real (`/dashboard/meu-armario`):**
  - Badge de conectividade Wi-Fi Online/Offline (tempo real baseado no último sinal do ESP32);
  - Indicador do sensor magnético de fim de curso (Porta Fechada / Aberta);
  - Indicador de estado do solenoide de trava (Trancado / Destrancado);
  - Ação rápida de **Abertura Remota** (`/dashboard/abrir`) com diagnósticos amigáveis para HTTP 409 (armário offline >90s, porta já aberta ou trava liberada);
  - Alerta visual permanente e bloqueio caso o armário esteja inativo no sistema.
- **Gestão de TAGs RFID / NFC (`/dashboard/tags`):**
  - Listagem com UID, tipo/papel (ADMIN / USUÁRIO), status e último acesso registrado;
  - Modal para cadastro de novas TAGs com validação de campo;
  - Revogação de acesso de TAG com diálogo de confirmação;
  - Proteção visual e bloqueio de exclusão para TAGs de perfil ADMIN (superusuário).
- **Histórico de Uso e Auditoria (`/dashboard/historico`):**
  - Linha do tempo cronológica com seletor de limite (20, 50, 100, 200 eventos);
  - Filtro por categorias (Acessos, Porta & Trava, TAGs, Sistema) e busca por UID;
  - Badges com cores contextuais por evento e identificação de origem (Físico vs Dashboard);
  - Botão de atualização manual (Refresh).
- **Tema Claro / Escuro:**
  - Suporte completo a alternância de tema no cabeçalho com persistência no navegador.

---

## 🛠️ Tecnologias Utilizadas

- **Framework:** [React 18](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/)
- **Bundler:** [Vite 6](https://vitejs.dev/)
- **Estilização:** [Tailwind CSS 3](https://tailwindcss.com/)
- **Ícones:** [Lucide React](https://lucide.dev/)
- **Gerenciamento de Requisições / Cache:** [TanStack Query v5](https://tanstack.com/query/latest) (React Query)
- **Cliente HTTP:** [Axios](https://axios-http.com/) com interceptors de autenticação
- **Notificações:** [Sonner](https://sonner.emilkowal.ski/)

---

## 📁 Estrutura de Pastas

```text
src/
├── api/             # Instância do Axios, interceptors, endpoints e queries TanStack
├── components/      # Modais (TagModal, InactiveLockerModal, ConfirmationModal), Badges e Navbar
├── contexts/        # AuthContext (sessão, logout, expurgo de cache) e ThemeContext
├── pages/           # LoginPage, OverviewPage, TagsPage, LogsPage
├── types/           # Interfaces TypeScript sincronizadas com os contratos da API
├── App.tsx          # Roteamento baseado em abas e Toaster
├── main.tsx         # Providers globais (QueryClient, Auth, Theme)
└── index.css        # Diretivas Tailwind CSS
```

---

## ⚙️ Pré-requisitos

- **Node.js** v18+ ou v20+
- **npm** ou **yarn** / **pnpm**
- **SmartLocker API** em execução (geralmente em `http://localhost:8000`)

---

## 📦 Como Instalar e Executar

1. **Clone o repositório:**
   ```bash
   git clone <URL_DO_REPOSITORIO>
   cd smartlocker-dashboard
   ```

2. **Instale as dependências:**
   ```bash
   npm install
   ```

3. **Configure as variáveis de ambiente:**
   Copie o arquivo de exemplo:
   ```bash
   cp .env.example .env
   ```
   Defina a URL da API no arquivo `.env`:
   ```env
   VITE_API_BASE_URL=http://localhost:8000
   ```

4. **Inicie o servidor de desenvolvimento:**
   ```bash
   npm run dev
   ```
   Acesse no navegador: `http://localhost:5173`

5. **Gere a build de produção:**
   ```bash
   npm run build
   ```
   Os arquivos estáticos otimizados serão gerados na pasta `dist/`.

---

## 🔐 Dados de Teste

Para testar rapidamente a interface conectada à API local:
- **MAC Address:** `AA:BB:CC:DD:EE:01`
- **Senha da Máquina:** `senha-forte-123`
*(Você também pode simplesmente clicar em "Preencher dados de exemplo" na tela de login).*
