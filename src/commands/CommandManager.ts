import { REST, Routes, Collection, CommandInteraction } from 'discord.js';
import { BaseCommand } from './BaseCommand';
import { Logger } from '../utils/Logger';

export class CommandManager {
  private commands: Collection<string, BaseCommand>;

  constructor() {
    this.commands = new Collection();
  }

  public registerCommand(command: BaseCommand): void {
    this.commands.set(command.name, command);
    Logger.info(`Command registriert: ${command.name}`);
  }

  public async deployCommands(token: string, clientId: string): Promise<void> {
    try {
      const commandsData = Array.from(this.commands.values()).map(cmd => 
        cmd.buildCommand().toJSON()
      );

      const rest = new REST({ version: '10' }).setToken(token);

      Logger.info('Beginne mit der Registrierung globaler Slash-Befehle...');

      const data = await rest.put(
        Routes.applicationCommands(clientId),
        { body: commandsData }
      ) as any[];

      Logger.success(`Erfolgreich ${data.length} globale Befehle registriert.`);
    } catch (error) {
      Logger.error('Fehler beim Registrieren der globalen Befehle', error);
      throw error;
    }
  }

  public async handleInteraction(interaction: CommandInteraction): Promise<void> {
    const command = this.commands.get(interaction.commandName);

    if (!command) {
      Logger.warn(`Unbekannter Befehl: ${interaction.commandName}`);
      return;
    }

    try {
      await command.execute(interaction);
    } catch (error) {
      Logger.error(`Fehler beim Ausführen des Befehls ${interaction.commandName}`, error);
      
      const errorMessage = error instanceof Error ? error.message : 'Unbekannter Fehler';
      
      if (interaction.deferred || interaction.replied) {
        await interaction.editReply(`❌ Ein Fehler ist aufgetreten: ${errorMessage}`);
      } else {
        await interaction.reply({
          content: `❌ Ein Fehler ist aufgetreten: ${errorMessage}`,
          ephemeral: true
        });
      }
    }
  }

  public getCommands(): Collection<string, BaseCommand> {
    return this.commands;
  }
}



