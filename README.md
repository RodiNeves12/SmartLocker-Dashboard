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

### 🪟 No Windows (PowerShell / CMD)

#### 1. Instalar as Dependências

```cmd
npm install
```

#### 2. Configurar Variáveis de Ambiente

Crie um arquivo `.env` na raiz do projeto contendo o endereço da API Central:

```env
VITE_API_BASE_URL=http://localhost:8000
```

#### 3. Execução em Primeiro Plano (Interativa)

- **Via Script de Execução Automatizado:**

  ```cmd
  .\iniciar.bat
  ```

- **Via Comando Direto no Prompt / PowerShell:**

  ```cmd
  npm run dev -- --host 0.0.0.0
  ```

  > Acesse no navegador pelo endereço `http://localhost:5173` ou pelo IP da rede local indicado no terminal.

#### 4. Execução em Segundo Plano (Background)

- **Via Prompt de Comando (CMD):**

  ```cmd
  start /B npm run dev -- --host 0.0.0.0 > app.log 2>&1
  ```

- **Via PowerShell:**

  ```powershell
  Start-Process -FilePath "npm.cmd" -ArgumentList "run", "dev", "--", "--host", "0.0.0.0" -WindowStyle Hidden
  ```

- **Encerrar o serviço em segundo plano no Windows:**

  - **No CMD (Prompt de Comando):**
    ```cmd
    # Identifica o número do processo (PID) ocupando a porta 5173
    netstat -ano | findstr :5173

    # Encerrar o processo pelo PID encontrado
    taskkill /PID <NUMERO_DO_PID> /F
    ```

  - **No PowerShell:**
    ```powershell
    # Identifica e encerra o processo que está ocupando a porta 5173 diretamente
    Get-NetTCPConnection -LocalPort 5173 | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force }
    ```

---

### 🐧 No Linux

#### 1. Instalação e Configuração

```bash
# Instalar as dependências do Node.js
npm install

# Conceder permissão de execução ao script shell
chmod +x iniciar.sh
```

#### 2. Execução em Primeiro Plano

```bash
./iniciar.sh
# Ou direto via NPM:
npm run dev -- --host 0.0.0.0
```

#### 3. Execução em Segundo Plano (Background)

```bash
nohup ./iniciar.sh > app.log 2>&1 &
```

> Os logs de saída serão gravados no arquivo `app.log` criado na raiz do projeto.

#### 4. Gerenciamento e Encerramento do Processo

```bash
# Verificar os processos do Vite em execução
ps aux | grep vite

# Encerrar a aplicação em segundo plano
pkill -f vite
# Ou encerrar diretamente pelo PID que escuta a porta 5173:
kill -9 $(lsof -t -i:5173)
```

---

### 📱 No Termux (Android)

No Termux, o servidor de desenvolvimento do Vite funciona nativamente via Node.js.

#### 1. Instalação de Pacotes do Sistema e Dependências

```bash
# Atualizar repositórios e instalar o Node.js LTS
pkg update && pkg upgrade -y
pkg install git nodejs-lts nano -y

# Instalar as dependências do projeto
npm install
```

#### 2. Aprovar Scripts do Compiler (Se Solicitado)

Caso o Vite/esbuild solicite permissão de binários no Android:

```bash
npm install-scripts approve esbuild
```

#### 3. Configurar o `.env`

```bash
nano .env
```

Adicione a URL da sua API na rede local:
```env
VITE_API_BASE_URL=http://192.168.1.100:8000
```

#### 4. Execução e Gerenciamento

```bash
# Conceder permissão de execução
chmod +x iniciar.sh

# Executar em primeiro plano
./iniciar.sh

# Executar em segundo plano (background)
nohup ./iniciar.sh > app.log 2>&1 &

# Encerrar o processo no Termux
pkill -f vite
```

---

## 🏗️ Build de Produção

Para compilar e otimizar a aplicação para distribuição em produção:

```cmd
npm run build
```

Os arquivos estáticos otimizados serão gerados dentro do diretório `dist/`.