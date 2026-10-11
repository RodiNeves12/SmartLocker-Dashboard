export interface AutenticarRequest {
  mac_address: string;
  senha_maquina: string;
}

export interface AutenticarResponse {
  access_token: string;
  token_type: string;
  locker_id: number;
  expires_in: number | null;
}

export interface LockerInfo {
  locker_id: number;
  identificador: string;
  mac_address: string | null;
  nome: string;
  ativo: boolean;
  porta_fechada?: boolean;
  trava_aberta?: boolean;
  esp32_last_seen?: string | null;
  online?: boolean;
}

export interface TagItem {
  id: number;
  uid: string;
  tipo: 'USER' | 'ADMIN';
  ativa: boolean;
}

export interface TagCreateRequest {
  uid: string;
}

export interface TagCreateResponse {
  message: string;
  uid: string;
  tipo: 'USER' | 'ADMIN';
  ativa: boolean;
  locker_id: number;
}

export interface TagDeleteResponse {
  message: string;
  uid: string;
  locker_id: number;
}

export interface AbrirResponse {
  message: string;
  comando_id: number;
  locker_id: number;
  status: string;
}

export type LogEvento =
  | 'ACESSO_AUTORIZADO'
  | 'ACESSO_NEGADO'
  | 'PORTA_ABERTA'
  | 'PORTA_FECHADA'
  | 'TRAVA_ABERTA'
  | 'TRAVA_FECHADA'
  | 'TAG_CADASTRADA'
  | 'TAG_DESATIVADA'
  | 'TAG_REATIVADA'
  | 'RESET_FABRICA'
  | 'TAG_ADMIN_CADASTRADA'
  | string;

export interface AccessLogItem {
  id: number;
  tag_uid: string | null;
  locker_id: number | null;
  evento: LogEvento;
  data_hora: string;
}

export interface ApiErrorResponse {
  detail?: string | { msg?: string }[];
}
