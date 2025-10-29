import { config } from 'dotenv';
import { BotConfig } from '../types';

export class Config {
  private static instance: Config;
  private config: BotConfig;

  private constructor() {
    config();
    
    const token = process.env.DISCORD_TOKEN;
    const clientId = process.env.CLIENT_ID;

    if (!token || !clientId) {
      throw new Error('Fehlende Umgebungsvariablen: DISCORD_TOKEN und CLIENT_ID müssen gesetzt sein!');
    }

    this.config = {
      token,
      clientId,
    };
  }

  public static getInstance(): Config {
    if (!Config.instance) {
      Config.instance = new Config();
    }
    return Config.instance;
  }

  public get token(): string {
    return this.config.token;
  }

  public get clientId(): string {
    return this.config.clientId;
  }
}



