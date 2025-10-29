import { CommandInteraction, SlashCommandBuilder } from 'discord.js';
import { BaseCommand } from './BaseCommand';
import { MusicService } from '../services/MusicService';
import { Logger } from '../utils/Logger';

export class SkipCommand extends BaseCommand {
  public name = 'skip';
  public description = 'Überspringt das aktuelle Lied';

  constructor(private musicService: MusicService) {
    super();
  }

  public buildCommand(): SlashCommandBuilder {
    return new SlashCommandBuilder()
      .setName(this.name)
      .setDescription(this.description);
  }

  public async execute(interaction: CommandInteraction): Promise<void> {
    try {
      if (!this.isInVoiceChannel(interaction)) {
        await this.replyError(interaction, 'Es muss ein Sprachkanal beigetreten werden, um diesen Befehl zu verwenden!');
        return;
      }

      const success = this.musicService.skip(interaction.guild!);

      if (!success) {
        await this.replyError(interaction, 'Es wird nichts abgespielt!');
        return;
      }

      await this.replySuccess(interaction, '⏭️ Zum nächsten Lied gesprungen!');
    } catch (error) {
      Logger.error('Fehler beim Ausführen des Skip-Commands', error);
      const errorMessage = error instanceof Error ? error.message : 'Unbekannter Fehler';
      await this.replyError(interaction, `Ein Fehler ist aufgetreten: ${errorMessage}`);
    }
  }
}



