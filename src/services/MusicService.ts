import { Player, GuildQueue } from 'discord-player';
import { DefaultExtractors } from '@discord-player/extractor';
import { Client, Guild, GuildMember, TextChannel, VoiceBasedChannel } from 'discord.js';
import { YoutubeiExtractor } from 'discord-player-youtubei';
import { Logger } from '../utils/Logger';
import { QueueMetadata } from '../types';

export class MusicService {
  private player: Player;

  constructor(client: Client) {
    this.player = new Player(client);

    this.setupPlayerEvents();
  }

  private setupPlayerEvents(): void {
    this.player.events.on('playerStart', (queue, track) => {
      try {
        const metadata = queue.metadata as QueueMetadata;
        metadata.channel.send({
          embeds: [{
            color: 0x2b2d31,
            title: '🎵 Jetzt spielt',
            description: `**${track.title}**`,
            thumbnail: track.thumbnail ? { url: track.thumbnail } : undefined,
            footer: track.requestedBy ? { 
              text: `Angefordert von ${track.requestedBy.username}` 
            } : undefined
          }]
        }).catch(err => Logger.error('Fehler beim Senden der Nachricht', err));
      } catch (error) {
        Logger.error('Fehler beim PlayerStart-Event', error);
      }
    });

    this.player.events.on('playerError', (queue, error) => {
      Logger.error('Player-Fehler:', error);
      try {
        const metadata = queue.metadata as QueueMetadata;
        const errorMessage = error.message || 'Unbekannter Fehler';
        metadata.channel.send(`❌ Fehler bei der Wiedergabe: ${errorMessage}`)
          .catch(err => Logger.error('Konnte Fehlermeldung nicht senden', err));
      } catch (sendError) {
        Logger.error('Konnte Fehlermeldung nicht senden', sendError);
      }
    });

    this.player.events.on('error', (queue, error) => {
      Logger.error('Player-Fehler:', error);
      try {
        const metadata = queue.metadata as QueueMetadata;
        const errorMessage = error.message || 'Unbekannter Fehler';
        metadata.channel.send(`❌ Fehler bei der Wiedergabe: ${errorMessage}`)
          .catch(err => Logger.error('Konnte Fehlermeldung nicht senden', err));
      } catch (sendError) {
        Logger.error('Konnte Fehlermeldung nicht senden', sendError);
      }
    });

    this.player.events.on('emptyQueue', (queue) => {
      try {
        const metadata = queue.metadata as QueueMetadata;
        metadata.channel.send('✅ Alle Lieder wurden abgespielt!')
          .catch(err => Logger.error('Fehler beim Senden der Nachricht', err));
      } catch (error) {
        Logger.error('Fehler beim EmptyQueue-Event', error);
      }
    });
  }

  public async initialize(): Promise<void> {
    try {
      // Registriere YouTubei-Extraktor
      await this.player.extractors.register(YoutubeiExtractor, {
        streamOptions: {
          useClient: 'ANDROID',
        },
        authentication: undefined,
      });
      Logger.success('YouTubei-Extraktor erfolgreich registriert!');
      
      // Lade Standard-Extraktoren mit neuer v7 API
      await this.player.extractors.loadMulti(DefaultExtractors);
      Logger.success('Standard-Extraktoren geladen');
    } catch (error) {
      Logger.error('Fehler beim Laden der Extraktoren', error);
      throw error;
    }
  }

  public async play(
    guild: Guild,
    voiceChannel: VoiceBasedChannel,
    textChannel: TextChannel,
    query: string,
    requestedBy: GuildMember
  ): Promise<string> {
    try {
      let queue = this.player.nodes.get(guild);

      if (!queue) {
        queue = this.player.nodes.create(guild, {
          metadata: {
            channel: textChannel
          } as QueueMetadata,
          selfDeaf: true,
          volume: 80,
          leaveOnEmpty: true,
          leaveOnEnd: true,
          leaveOnStop: true
        });
      }

      if (!queue.connection) {
        await queue.connect(voiceChannel);
      }

      const result = await this.searchTrack(query, requestedBy);

      if (!result || result.tracks.length === 0) {
        return '❌ Keine Ergebnisse gefunden! Bitte versuche einen anderen Link oder Suchbegriff.';
      }

      if (result.playlist) {
        queue.addTrack(result.tracks);
        await queue.node.play();
        return `✅ **${result.tracks.length}** Lieder aus der Playlist **${result.playlist.title}** zur Warteschlange hinzugefügt!`;
      } else {
        queue.addTrack(result.tracks[0]);
        if (!queue.isPlaying()) {
          await queue.node.play();
        }
        return `✅ **${result.tracks[0].title}** zur Warteschlange hinzugefügt!`;
      }
    } catch (error) {
      Logger.error('Fehler beim Abspielen', error);
      throw error;
    }
  }

  private async searchTrack(query: string, requestedBy: GuildMember): Promise<any> {
    try {
      Logger.info(`Suche nach: ${query}`);
      
      // Verwende einfach die Standard-Suche, Player wählt automatisch YouTubei
      const result = await this.player.search(query, {
        requestedBy: requestedBy.user
      });

      if (!result || result.tracks.length === 0) {
        Logger.warn('Keine Ergebnisse gefunden');
        return null;
      }

      Logger.success(`${result.tracks.length} Track(s) gefunden`);
      return result;
    } catch (error) {
      Logger.error('Fehler bei der Suche', error);
      throw error;
    }
  }

  public stop(guild: Guild): boolean {
    const queue = this.player.nodes.get(guild);
    
    if (!queue || !queue.isPlaying()) {
      return false;
    }

    queue.delete();
    return true;
  }

  public skip(guild: Guild): boolean {
    const queue = this.player.nodes.get(guild);
    
    if (!queue || !queue.isPlaying()) {
      return false;
    }

    queue.node.skip();
    return true;
  }

  public getQueue(guild: Guild): GuildQueue | null {
    return this.player.nodes.get(guild) || null;
  }
}

