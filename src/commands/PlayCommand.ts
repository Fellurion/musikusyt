import { CommandInteraction, SlashCommandBuilder, SlashCommandOptionsOnlyBuilder, GuildMember } from 'discord.js';
import { BaseCommand } from './BaseCommand';
import { MusicService } from '../services/MusicService';
import { Logger } from '../utils/Logger';

export class PlayCommand extends BaseCommand {
  public name = 'play';
  public description = 'Spielt ein YouTube-Video oder eine Playlist ab';

  constructor(private musicService: MusicService) {
    super();
  }

  public buildCommand(): SlashCommandBuilder | SlashCommandOptionsOnlyBuilder {
    return new SlashCommandBuilder()
      .setName(this.name)
      .setDescription(this.description)
      .addStringOption(option =>
        option
          .setName('url')
          .setDescription('YouTube-URL oder Suchbegriff')
          .setRequired(true)
      );
  }

  public async execute(interaction: CommandInteraction): Promise<void> {
    try {
      // Sofort defer um 3-Sekunden-Limit zu vermeiden
      await interaction.deferReply().catch(() => {});

      if (!this.isInVoiceChannel(interaction)) {
        await this.replyError(interaction, 'Es muss ein Sprachkanal beigetreten werden, um diesen Befehl zu verwenden!');
        return;
      }

      const member = interaction.member as GuildMember;
      const voiceChannel = member.voice.channel;

      if (!voiceChannel) {
        await this.replyError(interaction, 'Es konnte kein Sprachkanal gefunden werden!');
        return;
      }

      const query = interaction.options.get('url', true).value as string;

      if (!query) {
        await this.replyError(interaction, 'Es muss eine YouTube-URL oder ein Suchbegriff angegeben werden!');
        return;
      }

      const result = await this.musicService.play(
        interaction.guild!,
        voiceChannel,
        interaction.channel as any,
        query,
        member
      );

      await this.replySuccess(interaction, result);
    } catch (error) {
      Logger.error('Fehler beim Ausführen des Play-Commands', error);
      const errorMessage = error instanceof Error ? error.message : 'Unbekannter Fehler';
      await this.replyError(interaction, `Ein Fehler ist aufgetreten: ${errorMessage}`);
    }
  }
}

