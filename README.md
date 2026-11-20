# SmartLocker Web Dashboard (v3.0.0) 🖥️

Interface web moderna para gerenciamento, monitoramento em tempo real, auditoria e provisionamento de armários inteligentes (**Smart Lockers**). O painel atua como o cliente visual da **SmartLocker API v3.0.0**, oferecendo controle remoto de travas, gestão de credenciais RFID/NFC e setup presencial do microcontrolador **ESP32**.

Projetado com arquitetura responsiva e multiplataforma, sendo totalmente compatível com **Windows**, **Linux** e **Termux (Android)**.

---

## 🚀 Tecnologias Utilizadas

* **React 18 + TypeScript** (Biblioteca de interface reativa com tipagem estática estrita)
* **Vite 6** (Bundler e servidor de desenvolvimento de alta velocidade)
* **Tailwind CSS 3** (Estilização utilitária com suporte nativo a Tema Claro e Escuro)
* **TanStack Query v5** (Gerenciamento de cache, *polling* inteligente e sincronização de estado assíncrono)
* **Axios** (Cliente HTTP configurado com *interceptors* de autenticação e tratamento de exceções)
* **Lucide React** (Conjunto de ícones vetoriais)
* **Sonner** (Sistema de notificações *toast* não bloqueantes)
* **Web Serial API** (`navigator.serial` para comunicação direta via USB/Bluetooth SPP com o ESP32)

---

## 🌐 Compatibilidade Multiplataforma (Windows / Linux / Termux)

A Dashboard conta com adaptações estruturais para operar de forma consistente em diferentes dispositivos e sistemas operacionais:

* **Acesso em Rede Local (`--host 0.0.0.0`)**: Configurado para escutar em todas as interfaces de rede disponíveis, permitindo que operadores acessem o painel pelo navegador de smartphones ou tablets na mesma rede Wi-Fi.
* **Comunicação Hardware vs. Navegador Mobile**: O assistente de provisionamento presencial via **Web Serial API** (`navigator.serial`) opera nativamente no **Google Chrome** e **Microsoft Edge** em computadores (Windows, Linux e macOS). Em dispositivos **Android / Termux**, o navegador mobile bloqueia portas seriais Bluetooth Classic por políticas de sandbox, mantendo 100% operacionais todas as funções de rede (telemetria ao vivo, abertura remota, logs e cadastro manual/NFC de TAGs).
* **Persistência de Sessão e Preferências**: Armazena o token Bearer de sessão e a escolha de tema (`light` / `dark`) localmente no navegador, mantendo o estado entre recarregamentos.

---

## 📁 Estrutura do Projeto

```text
SmartLocker-Dashboard/
├── src/
│   ├── api/
│   │   ├── client.ts          # Instância Axios, interceptors (401/409) e tratamento de erros
│   │   └── queries.ts         # Hooks TanStack Query (polling de estado, logs e mutations)
│   ├── components/
│   │   ├── BluetoothSetupModal.tsx  # Assistente de provisionamento Serial/Bluetooth do ESP32
│   │   ├── ConfirmationModal.tsx    # Diálogo reutilizável para ações críticas/destrutivas
│   │   ├── InactiveLockerModal.tsx  # Alerta global de bloqueio para armário inativo/resetado
│   │   ├── LoadingSkeleton.tsx      # Esqueletos de carregamento e estados vazios
│   │   ├── Navbar.tsx               # Barra superior com telemetria rápida e troca de tema
│   │   ├── StatusBadge.tsx          # Badges de sensores físicos, FSM e eventos
│   │   └── TagModal.tsx             # Modal de cadastro de TAG (Manual e Leitura Remota)
│   ├── contexts/
│   │   ├── AuthContext.tsx    # Gerenciamento de sessão por máquina e logout automático
│   │   └── ThemeContext.tsx   # Controle global de Tema Claro / Escuro
│   ├── pages/
│   │   ├── LoginPage.tsx      # Autenticação da máquina e atalho para setup presencial
│   │   ├── OverviewPage.tsx   # Painel principal, telemetria em tempo real e abertura remota
│   │   ├── TagsPage.tsx       # Listagem, busca e revogação de TAGs RFID / NFC
│   │   └── LogsPage.tsx       # Trilha de auditoria com tradução do Dicionário Manual V2
│   ├── services/
│   │   └── esp32Bluetooth.ts  # Driver Web Serial e protocolo ASCII para o ESP32
│   ├── types/
│   │   └── index.ts           # Contratos TypeScript e Dicionário Oficial de Logs (Manual V2)
│   ├── App.tsx                # Guarda de rotas autenticadas e navegação por abas
│   ├── main.tsx               # Inicialização React 18 e Providers globais
│   └── index.css              # Diretivas base do Tailwind CSS
├── .env                       # Variáveis de ambiente (VITE_API_BASE_URL)
├── index.html                 # Documento HTML raiz
├── iniciar.bat                # Script de execução rápida para Windows
├── iniciar.sh                 # Script de execução rápida para Linux / Termux
├── package.json               # Dependências e scripts NPM
├── tsconfig.json              # Configurações do compilador TypeScript
├── vite.config.ts             # Configuração do bundler Vite
└── README.md
```

---

## ⚙️ Instalação e Execução

### 📋 Pré-requisitos

* **Node.js** v18+ ou v20+
* **SmartLocker API (v3.0.0)** em execução na rede (padrão: `http://localhost:8000`)
* **Google Chrome** ou **Microsoft Edge** no computador (caso utilize o assistente de setup Bluetooth/Serial)

---

### 🪟 No Windows (PowerShell / CMD)

#### 1. Instalar as Dependências

```cmd
npm install
```

#### 2. Configurar Variáveis de Ambiente

Crie um arquivo `.env` na raiz do projeto apontando para o endereço da API:

```env
VITE_API_BASE_URL=http://localhost:8000
```

#### 3. Execução em Primeiro Plano (Interativa)

* **Via Script Automatizado:**

```cmd
.\iniciar.bat
```

* **Via Comando Direto (CMD ou PowerShell):**

```cmd
npm run dev -- --host 0.0.0.0
```

#### 4. Execução em Segundo Plano (Background)

* **Via Prompt de Comando (CMD):**

```cmd
start /B npm run dev -- --host 0.0.0.0 > app.log 2>&1
```

* **Via PowerShell:**

```powershell
Start-Process -FilePath "npm.cmd" -ArgumentList "run", "dev", "--", "--host", "0.0.0.0" -WindowStyle Hidden
```

* **Encerrar o serviço em segundo plano no Windows:**

  * **No CMD:**
    ```cmd
    # Identifica o número do processo (PID) ocupando a porta 5173
    netstat -ano | findstr :5173

    # Encerra o processo pelo PID encontrado
    taskkill /PID <NUMERO_DO_PID> /F
    ```

  * **No PowerShell:**
    ```powershell
    # Identifica e encerra diretamente o processo da porta 5173
    Get-NetTCPConnection -LocalPort 5173 | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force }
    ```

---

### 🐧 No Linux

#### 1. Instalação e Configuração

```bash
# Instalar as dependências do Node.js
npm install

# Configurar a URL da API no arquivo .env
echo "VITE_API_BASE_URL=http://localhost:8000" > .env

# Conceder permissão de execução ao script shell
chmod +x iniciar.sh
```

#### 2. Execução em Primeiro Plano

```bash
./iniciar.sh
# Ou diretamente via NPM:
npm run dev -- --host 0.0.0.0
```

#### 3. Execução em Segundo Plano (Background)

```bash
nohup ./iniciar.sh > app.log 2>&1 &
```

> Os logs de saída serão gravados no arquivo `app.log` na raiz do projeto.

#### 4. Gerenciamento e Encerramento do Processo

```bash
# Verificar processos do Vite em execução
ps aux | grep vite

# Encerrar a aplicação em segundo plano
pkill -f vite
# Ou encerrar diretamente pelo PID que escuta a porta 5173:
kill -9 $(lsof -t -i:5173)
```

---

### 📱 No Termux (Android)

No Termux, a aplicação executa nativamente sobre o ambiente Node.js LTS.

#### 1. Preparação do Ambiente e Dependências

```bash
# Atualizar pacotes e instalar Git, Node.js LTS e Nano
pkg update && pkg upgrade -y
pkg install git nodejs-lts nano -y

# Instalar as dependências do projeto
npm install
```

#### 2. Aprovar Scripts do Compilador (Se Solicitado)

Caso o `npm` solicite aprovação de pós-instalação para o binário `esbuild` no Android:

```bash
npm install-scripts approve esbuild
```

#### 3. Configurar o `.env`

```bash
nano .env
```

Defina o IP local onde a SmartLocker API está em execução:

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

### 📍 Endereços de Acesso da Dashboard

* **Localhost**: [http://localhost:5173](http://localhost:5173)
* **Rede Local (LAN)**: `http://<IP_DO_DISPOSITIVO>:5173` (exibido no terminal ao iniciar)

### 🏗️ Build de Produção

Para gerar os arquivos estáticos otimizados para hospedagem:

```bash
npm run build
```

Os artefatos finais serão gerados na pasta `dist/`.

---

## 🧩 Funcionalidades e Módulos do Painel

1. **Autenticação da Máquina (`LoginPage`)**:
   * Vincula a interface web a um armário específico utilizando `nome` e `senha_maquina`.
   * Exibe diagnósticos visuais específicos para credenciais inválidas (`401`), armário inexistente (`404`) ou pendente de setup no hardware (`409`).
2. **Painel Principal & Telemetria (`OverviewPage`)**:
   * **Conectividade**: Indica se o ESP32 está *Online* ($\le 90\text{s}$ desde o último *heartbeat*) ou *Offline*.
   * **Sensores e FSM**: Exibe em tempo real o estado do sensor magnético da porta, do solenoide de trava e da Máquina de Estados Finitos (`ESTADO_PADRAO`, `ESTADO_TRAVA_ABERTA`, etc.).
   * **Abertura Remota**: Aciona o destravamento à distância e acompanha a fila de execução até a confirmação mecânica do hardware.
3. **Gestão de TAGs RFID / NFC (`TagsPage` & `TagModal`)**:
   * **Cadastro Manual / NFC Mobile**: Envio direto do código hexadecimal (`tag_hex`) para gravação na memória do armário.
   * **Leitura Remota no Hardware**: Coloca o leitor MFRC522 do armário em modo de escuta por 30 segundos (`LER_NOVA_TAG`), capturando o UID automaticamente ao aproximar o cartão.
   * **Revogação de Acesso**: Exclui permissões de usuários com diálogo de confirmação (`ConfirmationModal`).
4. **Trilha de Auditoria e Histórico (`LogsPage`)**:
   * Converte chaves técnicas do backend em descrições em português utilizando o **Dicionário Oficial do Manual V2**.
   * Distingue visualmente a origem de cada evento (`ESP32` vs. `DASHBOARD`) com filtros por categoria, busca textual e seletor de limite.
5. **Assistente de Setup ESP32 (`BluetoothSetupModal`)**:
   * Transmite sequencialmente pela porta Serial/Bluetooth (`115200 bps`) os comandos de provisionamento de fábrica:
     1. `SET_WIFI:<ssid>,<senha>,<hostname>`
     2. `SET_API:<link_da_api>`
     3. `SET_DASH:<usuario>,<senha>`
     4. `SALVAR_FIM`
   * Conta com console de depuração ao vivo exibindo o tráfego RX/TX em tempo real.

---

## 🔐 Segurança, Sessão e Proteções de Interface

* **Token Bearer de Alta Entropia**: Armazenado localmente após o login e injetado automaticamente no cabeçalho `Authorization: Bearer <token>` de todas as requisições.
* **Encerramento Automático por Expiração (`HTTP 401`)**: Interceptores globais limpam o cache e redirecionam imediatamente para a tela de login caso a sessão expire ou seja revogada.
* **Bloqueio de Armário Inativo (`InactiveLockerModal`)**: Intercepta respostas `HTTP 409` indicando reset de fábrica ou desativação do hardware, bloqueando operações na interface.
* **Proteção da TAG Master (`ADMIN`)**: Bloqueia visual e logicamente qualquer tentativa de remoção da TAG Administrador configurada durante o provisionamento presencial.

---

## 📡 Mapa de Integração com a API (`/dashboard`)

| Módulo / Tela | Método e Endpoint | Papel Operacional na Dashboard |
| :--- | :--- | :--- |
| **Login** | `POST /dashboard/lockers` | Autentica a máquina e obtém o token de sessão Bearer. |
| **Telemetria / Navbar** | `GET /dashboard/lockers/{id}/estado` | *Polling* contínuo de status online ($\le 90\text{s}$), porta, trava e FSM. |
| **Abertura Remota** | `POST /dashboard/lockers/{id}/comandos/abrir` | Enfileira o comando `ABRIR_PORTA` com validação de sensores. |
| **Gestão de TAGs** | `GET /dashboard/lockers/{id}/tags` | Lista as TAGs ativas (`USER`) e a TAG Mestre (`ADMIN`). |
| **Cadastro Manual** | `POST /dashboard/lockers/{id}/tags` | Enfileira o comando `ADICIONAR_TAG` com o UID informado. |
| **Escuta RFID Remota** | `POST /dashboard/lockers/{id}/comandos/ler-tag` | Enfileira `LER_NOVA_TAG` para captura presencial no leitor MFRC522. |
| **Revogação de TAG** | `DELETE /dashboard/lockers/{id}/tags/{uid}` | Enfileira `REMOVER_TAG` para expurgo da memória do ESP32. |
| **Acompanhamento** | `GET /dashboard/comandos/{comando_id}` | *Polling* de resolução (`Pendente` $\rightarrow$ `Em Execução` $\rightarrow$ `Executado`). |
| **Auditoria** | `GET /dashboard/lockers/{id}/logs` | Consulta cronológica de eventos com suporte a *Polling Delta*. |