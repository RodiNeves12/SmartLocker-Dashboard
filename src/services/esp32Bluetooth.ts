// src/services/esp32Bluetooth.ts
// Serviço para comunicação do Dashboard com o microcontrolador ESP32
// Utiliza a Web Serial API (compatível nativamente com Bluetooth Serial SPP pareado no Windows/OS e USB Serial)
// e fornece fallback estruturado para Web Bluetooth API.

import { Esp32SetupConfig } from '../types';

export interface SetupLogEntry {
  timestamp: string;
  tipo: 'enviado' | 'recebido' | 'info' | 'erro';
  texto: string;
}

export class Esp32SerialBluetoothService {
  private port: any = null;
  private reader: any = null;
  private writer: any = null;
  private textDecoder: any = null;
  private textEncoder: any = null;
  private readableStreamClosed: any = null;
  private writableStreamClosed: any = null;
  private isConnected = false;

  public static isWebSerialSupported(): boolean {
    return typeof navigator !== 'undefined' && 'serial' in navigator;
  }

  public static isWebBluetoothSupported(): boolean {
    return typeof navigator !== 'undefined' && 'bluetooth' in navigator;
  }

  public getConnected(): boolean {
    return this.isConnected;
  }

  /**
   * Solicita ao usuário a seleção da porta serial (Porta COM virtual do Bluetooth "SmartLock_Setup" ou USB)
   * e abre o canal a 115200 bps.
   */
  public async conectar(onLog?: (entry: SetupLogEntry) => void): Promise<void> {
    if (!Esp32SerialBluetoothService.isWebSerialSupported()) {
      throw new Error(
        'A Web Serial API não é suportada por este navegador. Por favor, utilize o Google Chrome ou Microsoft Edge.'
      );
    }

    try {
      this.log(onLog, 'info', 'Solicitando seleção de porta serial / Bluetooth...');
      // Solicita a porta serial ao usuário (janela nativa do navegador)
      const nav = navigator as any;
      this.port = await nav.serial.requestPort();

      this.log(onLog, 'info', 'Abrindo conexão serial em 115200 bps...');
      await this.port.open({ baudRate: 115200 });

      // Configura Streams para Leitura e Escrita Textual
      this.textDecoder = new (window as any).TextDecoderStream();
      this.readableStreamClosed = this.port.readable.pipeTo(this.textDecoder.writable);
      this.reader = this.textDecoder.readable.getReader();

      this.textEncoder = new (window as any).TextEncoderStream();
      this.writableStreamClosed = this.textEncoder.readable.pipeTo(this.port.writable);
      this.writer = this.textEncoder.writable.getWriter();

      this.isConnected = true;
      this.log(onLog, 'info', 'Conectado com sucesso ao ESP32 via porta Serial/Bluetooth!');
    } catch (err: any) {
      this.isConnected = false;
      if (err.name === 'NotFoundError') {
        throw new Error('Nenhuma porta foi selecionada pelo usuário.');
      }
      throw new Error(`Falha ao conectar: ${err.message || err}`);
    }
  }

  /**
   * Envia uma linha de texto terminada com '\n' e aguarda a resposta do ESP32.
   */
  public async enviarComando(
    comando: string,
    timeoutMs = 4000,
    onLog?: (entry: SetupLogEntry) => void
  ): Promise<string> {
    if (!this.isConnected || !this.writer || !this.reader) {
      throw new Error('Dispositivo não conectado.');
    }

    this.log(onLog, 'enviado', comando);
    const mensagemFinal = comando.trim() + '\n';
    await this.writer.write(mensagemFinal);

    // Lê a resposta do buffer até encontrar quebra de linha ou timeout
    const resposta = await this.lerRespostaLinha(timeoutMs);
    this.log(onLog, 'recebido', resposta || '(Sem resposta do ESP32)');
    return resposta;
  }

  /**
   * Lê caracteres do reader até obter uma linha completa com '\n' ou estourar o timeout.
   */
  private async lerRespostaLinha(timeoutMs = 5000): Promise<string> {
    let acumulado = '';

    const timeoutPromise = new Promise<string>((_, reject) => {
      setTimeout(() => reject(new Error('TIMEOUT_LEITURA')), timeoutMs);
    });

    const readLoop = async (): Promise<string> => {
      while (true) {
        const { value, done } = await this.reader.read();
        if (done) break;
        if (value) {
          acumulado += value;
          if (acumulado.includes('\n')) {
            break;
          }
        }
      }
      return acumulado.trim();
    };

    try {
      return await Promise.race([readLoop(), timeoutPromise]);
    } catch (err) {
      return acumulado.trim();
    }
  }

  /**
   * Executa a sequência padrão completa de setup presencial definida no firmware do ESP32:
   * 1. SET_WIFI:<SSID>,<SENHA>,<HOSTNAME>
   * 2. SET_API:<LINK_DA_API>
   * 3. SET_DASH:<USUARIO>,<SENHA>
   * 4. SALVAR_FIM
   */
  public async executarSetup(
    config: Esp32SetupConfig,
    onProgresso?: (passo: number, total: number, msg: string) => void,
    onLog?: (entry: SetupLogEntry) => void
  ): Promise<void> {
    const totalPassos = 4;

    // Passo 1: Wi-Fi
    onProgresso?.(1, totalPassos, 'Configurando parâmetros de Wi-Fi...');
    const hostname = config.wifiHostname?.trim() || 'armario-esp32';
    const pass = config.wifiPassword || '';
    const cmdWifi = `SET_WIFI:${config.wifiSsid.trim()},${pass},${hostname}`;
    const respWifi = await this.enviarComando(cmdWifi, 5000, onLog);
    if (!respWifi.includes('OK')) {
      throw new Error(`Erro na configuração do Wi-Fi: ${respWifi || 'Sem retorno do ESP32'}`);
    }

    // Passo 2: API
    onProgresso?.(2, totalPassos, 'Configurando URL da API Central...');
    const cmdApi = `SET_API:${config.apiLink.trim()}`;
    const respApi = await this.enviarComando(cmdApi, 4000, onLog);
    if (!respApi.includes('OK')) {
      throw new Error(`Erro na configuração da API: ${respApi || 'Sem retorno do ESP32'}`);
    }

    // Passo 3: Credenciais do Armário (Dashboard)
    onProgresso?.(3, totalPassos, 'Definindo nome e senha da máquina...');
    const cmdDash = `SET_DASH:${config.usuario.trim()},${config.senha.trim()}`;
    const respDash = await this.enviarComando(cmdDash, 4000, onLog);
    if (!respDash.includes('OK')) {
      throw new Error(`Erro ao definir credenciais: ${respDash || 'Sem retorno do ESP32'}`);
    }

    // Passo 4: Salvar e Finalizar Setup
    onProgresso?.(4, totalPassos, 'Enviando comando de finalização (SALVAR_FIM)...');
    const respFim = await this.enviarComando('SALVAR_FIM', 4000, onLog);
    if (!respFim.includes('OK')) {
      throw new Error(`Erro ao finalizar setup: ${respFim || 'Sem retorno do ESP32'}`);
    }

    this.log(
      onLog,
      'info',
      'Configuração enviada com sucesso! O ESP32 está aguardando a aproximação da TAG Master presencial.'
    );
  }

  /**
   * Encerra a conexão serial e fecha streams de forma limpa.
   */
  public async desconectar(onLog?: (entry: SetupLogEntry) => void): Promise<void> {
    try {
      if (this.reader) {
        await this.reader.cancel();
        await this.readableStreamClosed.catch(() => {});
        this.reader = null;
      }
      if (this.writer) {
        await this.writer.close();
        await this.writableStreamClosed.catch(() => {});
        this.writer = null;
      }
      if (this.port) {
        await this.port.close();
        this.port = null;
      }
      this.isConnected = false;
      this.log(onLog, 'info', 'Porta serial / Bluetooth desconectada.');
    } catch (err: any) {
      this.isConnected = false;
      this.log(onLog, 'erro', `Erro ao desconectar: ${err.message || err}`);
    }
  }

  private log(
    onLog: ((entry: SetupLogEntry) => void) | undefined,
    tipo: 'enviado' | 'recebido' | 'info' | 'erro',
    texto: string
  ): void {
    const timestamp = new Date().toLocaleTimeString('pt-BR');
    onLog?.({ timestamp, tipo, texto });
  }
}

export const esp32BluetoothService = new Esp32SerialBluetoothService();
