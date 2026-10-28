// src/types/index.ts
// Tipagens alinhadas rigorosamente ao Manual Completo de Rotas e Trilha de Auditoria (Logs) V2
// e API v3.0.0 do Smart Locker.

// ============================================================================
// 1. AUTENTICAÇÃO E LOGIN (/dashboard/lockers)
// ============================================================================

export interface DashboardAuthRequest {
  nome: string;
  senha_maquina: string;
}

export type AutenticarRequest = DashboardAuthRequest;

export interface DashboardAuthResponse {
  token: string;
  tipo_token: string;
  maquina_id: number;
  identificador: string;
  nome: string;
  tag_mestre: string | null;
  configurado: boolean;
  estado_maquina: string;
  receber_comando: boolean;
}

export type AutenticarResponse = DashboardAuthResponse;

// ============================================================================
// 2. DIAGNÓSTICO E TELEMETRIA DO ARMÁRIO (/dashboard/lockers/{id}/estado)
// ============================================================================

export interface DashboardLockerEstadoResponse {
  maquina_id: number;
  nome: string;
  online: boolean;
  ultima_comunicacao: string | null;
  configurado: boolean;
  porta_fechada: boolean;
  trava_aberta: boolean;
  estado_maquina: string;
  receber_comando: boolean;
}

export type LockerInfo = DashboardLockerEstadoResponse;

// ============================================================================
// 3. GESTÃO DE TAGS RFID/NFC (/dashboard/lockers/{id}/tags)
// ============================================================================

export interface DashboardTagItemResponse {
  id: number;
  tag_hex: string;
  tipo: 'USER' | 'ADMIN';
  ativa: boolean;
}

export type TagItem = DashboardTagItemResponse;

export interface DashboardAddTagRequest {
  comando: 'ADICIONAR_TAG';
  tag_hex: string;
}

// ============================================================================
// 4. COMANDOS REMOTOS E POLLING (/dashboard/comandos/*)
// ============================================================================

export interface DashboardComandoEnfileiradoResponse {
  message: string;
  comando_id: number;
  comando: string;
  tag_hex: string | null;
  estado: 'Pendente' | 'Em Execução' | 'Executado' | string;
  status_execucao: 'sucesso' | 'falha' | null;
}

export type AbrirResponse = DashboardComandoEnfileiradoResponse;

export interface DashboardComandoStatusResponse {
  comando_id: number;
  comando: string;
  estado: 'Pendente' | 'Em Execução' | 'Executado';
  status_execucao: 'sucesso' | 'falha' | null;
  tag_hex: string | null;
  mensagem: string | null;
}

// ============================================================================
// 5. HISTÓRICO E TRILHA DE AUDITORIA (/dashboard/lockers/{id}/logs)
// ============================================================================

export type OrigemLog = 'ESP32' | 'DASHBOARD';

export interface DashboardLogItemResponse {
  id: number;
  evento: string;
  tag_hex: string | null;
  data_hora: string;
  origem: OrigemLog | string;
}

export type AccessLogItem = DashboardLogItemResponse;

export interface DashboardLogsListResponse {
  houve_alteracao: boolean;
  ultimo_log_id: number | null;
  logs: DashboardLogItemResponse[];
}

export interface ApiErrorResponse {
  detail?: string | { msg?: string; message?: string }[];
  message?: string;
}

// ============================================================================
// 6. DICIONÁRIO OFICIAL DE LOGS (MANUAL V2, SEÇÃO 2)
// ============================================================================

export interface InfoDicionarioLog {
  descricao: string;
  categoria: 'ACESSO' | 'PORTA_TRAVA' | 'TAGS' | 'SISTEMA' | 'COMANDOS';
  tipoBadge: 'sucesso' | 'erro' | 'alerta' | 'neutro';
}

export const DICIONARIO_LOGS: Record<string, InfoDicionarioLog> = {
  // Origem: ESP32 (Hardware)
  REGISTRO_MAQUINA: {
    descricao: 'Armário registrado e configurado no sistema com sucesso.',
    categoria: 'SISTEMA',
    tipoBadge: 'sucesso',
  },
  RESET_FABRICA: {
    descricao: 'Reset de fábrica presencial realizado no armário.',
    categoria: 'SISTEMA',
    tipoBadge: 'erro',
  },
  INCLUSAO_LOCAL_TAG: {
    descricao: 'TAG cadastrada presencialmente via botão físico do armário.',
    categoria: 'TAGS',
    tipoBadge: 'sucesso',
  },
  EXCLUSAO_LOCAL_TAG: {
    descricao: 'TAG removida presencialmente via botão físico do armário.',
    categoria: 'TAGS',
    tipoBadge: 'alerta',
  },
  ACESSO_AUTORIZADO: {
    descricao: 'Acesso presencial liberado via aproximação de TAG.',
    categoria: 'ACESSO',
    tipoBadge: 'sucesso',
  },
  ACESSO_NEGADO_TAG_INVALIDA: {
    descricao: 'Acesso presencial negado: TAG não possui permissão neste armário.',
    categoria: 'ACESSO',
    tipoBadge: 'erro',
  },
  GERENCIAR_TAG_NEGADO_TAG_ADMIN_INVALIDA: {
    descricao: 'Acesso ao menu de cadastro negado: TAG Administrador incorreta.',
    categoria: 'TAGS',
    tipoBadge: 'erro',
  },
  RESET_NEGADO_TAG_ADMIN_INVALIDA: {
    descricao: 'Solicitação de reset de fábrica recusada: TAG Administrador incorreta.',
    categoria: 'SISTEMA',
    tipoBadge: 'erro',
  },
  COMANDO_ABRIR_PORTA_SUCESSO: {
    descricao: 'Porta aberta com sucesso via comando remoto.',
    categoria: 'PORTA_TRAVA',
    tipoBadge: 'sucesso',
  },
  FALHA_SOLENOIDE_HARDWARE: {
    descricao: 'Falha mecânica ou elétrica no acionamento do solenoide da trava.',
    categoria: 'PORTA_TRAVA',
    tipoBadge: 'erro',
  },
  COMANDO_LER_NOVA_TAG_SUCESSO: {
    descricao: 'Leitura presencial de nova TAG realizada com sucesso pelo leitor MFRC522.',
    categoria: 'TAGS',
    tipoBadge: 'sucesso',
  },
  FALHA_LEITOR_RFID_TIMEOUT: {
    descricao: 'Tempo esgotado (30 segundos) sem aproximação de TAG no leitor do armário.',
    categoria: 'TAGS',
    tipoBadge: 'alerta',
  },
  FALHA_LEITOR_RFID_HARDWARE: {
    descricao: 'Falha de hardware na comunicação com o módulo leitor RFID MFRC522.',
    categoria: 'TAGS',
    tipoBadge: 'erro',
  },
  COMANDO_ADCIONAR_TAG_SUCESSO: {
    descricao: 'TAG salva com sucesso na memória interna do armário.',
    categoria: 'TAGS',
    tipoBadge: 'sucesso',
  },
  FALHA_INCLUSAO_MEMORIA_CHEIA: {
    descricao: 'Falha na inclusão: A memória interna do armário está lotada.',
    categoria: 'TAGS',
    tipoBadge: 'erro',
  },
  FALHA_INCLUSAO_TAG_JA_EXISTE: {
    descricao: 'Falha na inclusão: TAG já existe na memória da máquina.',
    categoria: 'TAGS',
    tipoBadge: 'alerta',
  },
  FALHA_FORMATO_TAG_INVALIDO: {
    descricao: 'Falha no formato: UID em formato hexadecimal inválido.',
    categoria: 'TAGS',
    tipoBadge: 'erro',
  },
  COMANDO_REMOVER_TAG_SUCESSO: {
    descricao: 'TAG removida da memória interna do armário com sucesso.',
    categoria: 'TAGS',
    tipoBadge: 'sucesso',
  },
  FALHA_REMOVER_TAG: {
    descricao: 'Falha na remoção: TAG não foi localizada na memória do armário.',
    categoria: 'TAGS',
    tipoBadge: 'erro',
  },

  // Origem: DASHBOARD (Gestão Web)
  DASHBOARD_AUTENTICADA: {
    descricao: 'Painel web Dashboard conectado e autenticado com sucesso.',
    categoria: 'SISTEMA',
    tipoBadge: 'sucesso',
  },
  SOLICITACAO_ADICIONAR_TAG: {
    descricao: 'Solicitação de cadastro manual de TAG enviada via Dashboard.',
    categoria: 'TAGS',
    tipoBadge: 'neutro',
  },
  SOLICITACAO_REMOVER_TAG: {
    descricao: 'Solicitação de remoção de TAG enviada via Dashboard.',
    categoria: 'TAGS',
    tipoBadge: 'alerta',
  },
  SOLICITACAO_LEITURA_REMONTA_TAG: {
    descricao: 'Solicitação de captura de TAG presencial enviada via Dashboard.',
    categoria: 'TAGS',
    tipoBadge: 'neutro',
  },
  SOLICITACAO_ABERTURA_REMOTA: {
    descricao: 'Solicitação de abertura remota de porta enviada via Dashboard.',
    categoria: 'PORTA_TRAVA',
    tipoBadge: 'neutro',
  },
};

export function obterDescricaoEvento(evento: string): string {
  const info = DICIONARIO_LOGS[evento];
  if (info) return info.descricao;
  return evento.replace(/_/g, ' ');
}

// ============================================================================
// 7. ESTRUTURA PARA CONFIGURAÇÃO BLUETOOTH / SERIAL DO ESP32
// ============================================================================

export interface Esp32SetupConfig {
  wifiSsid: string;
  wifiPassword?: string;
  wifiHostname?: string;
  apiLink: string;
  usuario: string; // Nome do armário
  senha: string;   // Senha da máquina
}

export type BluetoothConnectionStatus =
  | 'DESCONECTADO'
  | 'CONECTANDO'
  | 'CONECTADO'
  | 'ENVIANDO'
  | 'CONCLUIDO'
  | 'ERRO';
