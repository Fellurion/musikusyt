import { CommandInteraction, SlashCommandBuilder, SlashCommandOptionsOnlyBuilder } from 'discord.js';
import { ICommand } from '../types';
import { Logger } from '../utils/Logger';

export abstract class BaseCommand implements ICommand {
  public abstract name: string;
  public abstract description: string;

  public abstract buildCommand(): SlashCommandBuilder | SlashCommandOptionsOnlyBuilder;
  public abstract execute(interaction: CommandInteraction): Promise<void>;

  protected isInVoiceChannel(interaction: CommandInteraction): boolean {
    const member = interaction.member;
    if (!member || !('voice' in member)) {
      return false;
    }
    return !!member.voice.channel;
  }

  protected async replyError(interaction: CommandInteraction, message: string): Promise<void> {
    const errorContent = { content: `❌ ${message}` };
    
    try {
      if (interaction.deferred) {
        await interaction.editReply(errorContent);
      } else if (interaction.replied) {
        await interaction.followUp(errorContent);
      } else {
        await interaction.reply({ ...errorContent, flags: 64 }); // 64 = ephemeral
      }
    } catch (error) {
      Logger.error('Fehler beim Senden der Fehlermeldung', error);
    }
  }

  protected async replySuccess(interaction: CommandInteraction, message: string): Promise<void> {
    try {
      if (interaction.deferred) {
        await interaction.editReply({ content: message });
      } else if (interaction.replied) {
        await interaction.followUp({ content: message });
      } else {
        await interaction.reply({ content: message });
      }
    } catch (error) {
      Logger.error('Fehler beim Senden der Erfolgsmeldung', error);
    }
  }
}

