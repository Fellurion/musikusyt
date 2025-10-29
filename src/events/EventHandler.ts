import { Client, Events, Interaction } from 'discord.js';
import { CommandManager } from '../commands/CommandManager';
import { Logger } from '../utils/Logger';

export class EventHandler {
  constructor(
    private client: Client,
    private commandManager: CommandManager
  ) {}

  public register(): void {
    this.client.once(Events.ClientReady, this.onReady.bind(this));
    this.client.on(Events.InteractionCreate, this.onInteractionCreate.bind(this));
    
    // Fehlerbehandlung
    process.on('uncaughtException', this.onUncaughtException.bind(this));
    process.on('unhandledRejection', this.onUnhandledRejection.bind(this));

    Logger.info('Event-Handler registriert');
  }

  private onReady(client: Client): void {
    Logger.success(`Bot ist online als ${client.user?.tag}!`);
  }

  private async onInteractionCreate(interaction: Interaction): Promise<void> {
    if (!interaction.isCommand()) return;

    await this.commandManager.handleInteraction(interaction);
  }

  private onUncaughtException(error: Error): void {
    Logger.error('Unbehandelter Fehler:', error);
  }

  private onUnhandledRejection(reason: any, _promise: Promise<any>): void {
    Logger.error('Unbehandelte Promise-Ablehnung:', reason);
  }
}

