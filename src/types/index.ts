import { CommandInteraction, TextChannel } from 'discord.js';

export interface ICommand {
  name: string;
  description: string;
  execute(interaction: CommandInteraction): Promise<void>;
}

export interface QueueMetadata {
  channel: TextChannel;
}

export interface BotConfig {
  token: string;
  clientId: string;
}

