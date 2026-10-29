# SmartLocker Web Dashboard (v3.0.0)

Frontend web moderno para gerenciamento, monitoramento em tempo real, auditoria e provisionamento do **Smart Locker (Armário Inteligente)**.

Desenvolvido em **React**, **TypeScript**, **Vite** e estilizado com **Tailwind CSS**. Comunica-se com a **SmartLocker API v3.0.0** através de requisições autenticadas por Bearer Token e conta com suporte a **Web Serial / Bluetooth** para setup presencial com o ESP32.

---

## 🚀 Funcionalidades

- **Conexão e Autenticação do Armário (`POST /dashboard/lockers`):**
  - Autenticação por Nome do Armário (`nome`) e Senha da Máquina (`senha_maquina`);
  - Armazenamento seguro de token Bearer de 32 bytes em `localStorage`;
  - Redirecionamento automático e limpeza de cache caso a sessão expire (HTTP 401);
  - Acesso direto ao assistente de configuração Bluetooth/Serial do ESP32.
- **Painel Principal & Telemetria em Tempo Real (`GET /dashboard/lockers/{id}/estado`):**
  - Badge de conectividade Wi-Fi Online/Offline (&le; 90s do último heartbeat do ESP32);
  - Indicador de estado da Máquina de Estados Finitos (FSM) do ESP32 (`ESTADO_PADRAO`, `ESTADO_TRAVA_ABERTA`, etc.);
  - Indicador do sensor magnético de fim de curso (Porta Fechada / Aberta);
  - Indicador de estado do solenoide de trava (Trancado / Destrancado);
  - Ação rápida de **Abertura Remota** (`POST /dashboard/lockers/{id}/comandos/abrir`) com acompanhamento de polling de resolução (`GET /dashboard/comandos/{id}`) e diagnósticos contextuais para HTTP 409.
- **Gestão de TAGs RFID / NFC (`/dashboard/lockers/{id}/tags`):**
  - Listagem com UID em formato hexadecimal (`tag_hex`), tipo/papel (ADMIN / USUÁRIO) e status de autorização;
  - Modal com suporte a dois métodos de cadastro:
    1. **Digitação Manual / NFC Mobile**: Envio manual de `tag_hex`;
    2. **Leitura Remota no Armário (`POST /comandos/ler-tag`)**: Coloca o leitor físico MFRC522 do armário em modo de escuta por 30 segundos, exibindo o status no display OLED e capturando o UID automaticamente;
  - Revogação de acesso de TAG com diálogo de confirmação;
  - Proteção visual e bloqueio de exclusão para a TAG Administrador Master (`ADMIN`).
- **Histórico de Uso e Auditoria (`GET /dashboard/lockers/{id}/logs`):**
  - Suporte a **Polling Delta** com parâmetro `ultimo_log_id`;
  - **Dicionário Oficial de Eventos do Manual V2**: Conversão automática de chaves técnicas em mensagens em linguagem natural brasileira;
  - Badges contextuais por categoria (Acessos, Porta & Trava, TAGs, Sistema) e procedência explícita (`ESP32` vs `DASHBOARD`);
  - Linha do tempo cronológica com seletor de limite (20, 50, 100, 200 eventos) e busca instantânea.
- **Assistente de Conexão ESP32 (Bluetooth / Web Serial):**
  - Comunicação direta do navegador com o microcontrolador ESP32 via **Web Serial API** (`navigator.serial`);
  - Compatível com a porta virtual Bluetooth Serial SPP do Windows ("SmartLock_Setup") e cabo USB de bancada / Wokwi;
  - Transmissão sequencial automatizada dos comandos de setup:
    1. `SET_WIFI:<ssid>,<senha>,<hostname>`
    2. `SET_API:<link_da_api>`
    3. `SET_DASH:<usuario>,<senha>`
    4. `SALVAR_FIM`
  - Console de depuração ao vivo no modal exibindo o tráfego serial em tempo real.
- **Tema Claro / Escuro:**
  - Suporte completo a alternância de tema no cabeçalho com persistência no navegador.

---

## 🛠️ Tecnologias Utilizadas

- **Framework:** [React 18](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/)
- **Bundler:** [Vite 6](https://vitejs.dev/)
- **Estilização:** [Tailwind CSS 3](https://tailwindcss.com/)
- **Ícones:** [Lucide React](https://lucide.dev/)
- **Gerenciamento de Requisições / Cache:** [TanStack Query v5](https://tanstack.com/query/latest)
- **Cliente HTTP:** [Axios](https://axios-http.com/) com interceptors de autenticação
- **Notificações:** [Sonner](https://sonner.emilkowal.ski/)
- **Comunicação Hardware:** Web Serial API (`navigator.serial`)

---

## 📁 Estrutura de Pastas

```text
src/
├── api/             # Instância do Axios, interceptors, endpoints e queries TanStack
├── components/      # Modais (TagModal, BluetoothSetupModal, ConfirmationModal), Badges e Navbar
├── contexts/        # AuthContext (sessão por máquina, logout) e ThemeContext
├── pages/           # LoginPage, OverviewPage, TagsPage, LogsPage
├── services/        # esp32Bluetooth.ts (comunicação Serial / Bluetooth com o hardware)
├── types/           # Interfaces TypeScript sincronizadas com o Manual V2 e dicionário de logs
├── App.tsx          # Roteamento baseado em abas e Toaster
├── main.tsx         # Providers globais (QueryClient, Auth, Theme)
└── index.css        # Diretivas Tailwind CSS
```

---

## ⚙️ Pré-requisitos

- **Node.js** v18+ ou v20+
- **SmartLocker API (v3.0.0)** em execução (geralmente em `http://localhost:8000`)
- **Navegador compatível com Web Serial**: Google Chrome ou Microsoft Edge (para o assistente Bluetooth/Serial)

---

## 📦 Como Instalar e Executar

1. **Instale as dependências:**
   ```cmd
   npm install
   ```

2. **Configure as variáveis de ambiente:**
   No arquivo `.env`:
   ```env
   VITE_API_BASE_URL=http://localhost:8000
   ```

3. **Inicie o servidor de desenvolvimento:**
   ```cmd
   npm run dev -- --host 0.0.0.0
   ```
   Acesse no navegador: `http://localhost:5173`

4. **Gerar build de produção:**
   ```cmd
   npm run build
   ```
