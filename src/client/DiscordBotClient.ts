import { Client, GatewayIntentBits } from 'discord.js';
import { Config } from '../config/Config';
import { MusicService } from '../services/MusicService';
import { CommandManager } from '../commands/CommandManager';
import { PlayCommand } from '../commands/PlayCommand';
import { StopCommand } from '../commands/StopCommand';
import { SkipCommand } from '../commands/SkipCommand';
import { EventHandler } from '../events/EventHandler';
import { Logger } from '../utils/Logger';

export class DiscordBotClient {
  private client: Client;
  private config: Config;
  private musicService: MusicService;
  private commandManager: CommandManager;
  private eventHandler: EventHandler;

  constructor() {
    this.config = Config.getInstance();
    
    this.client = new Client({
      intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.GuildVoiceStates
      ]
    });

    this.musicService = new MusicService(this.client);
    this.commandManager = new CommandManager();
    this.eventHandler = new EventHandler(this.client, this.commandManager);

    this.initializeCommands();
  }

  private initializeCommands(): void {
    this.commandManager.registerCommand(new PlayCommand(this.musicService));
    this.commandManager.registerCommand(new StopCommand(this.musicService));
    this.commandManager.registerCommand(new SkipCommand(this.musicService));
  }

  public async start(): Promise<void> {
    try {
      Logger.info('Starte Bot...');

      // Registriere Event-Handler
      this.eventHandler.register();

      // Melde Bot bei Discord an
      await this.client.login(this.config.token);

      // Warte bis der Bot bereit ist
      await new Promise<void>((resolve) => {
        this.client.once('ready', () => resolve());
      });

      // Initialisiere Music Service
      await this.musicService.initialize();

      // Registriere Befehle
      await this.commandManager.deployCommands(
        this.config.token,
        this.config.clientId
      );

      Logger.success('Bot erfolgreich gestartet!');
    } catch (error) {
      Logger.error('Fehler beim Starten des Bots', error);
      throw error;
    }
  }

  public async stop(): Promise<void> {
    Logger.info('Stoppe Bot...');
    await this.client.destroy();
    Logger.success('Bot gestoppt');
  }
}



