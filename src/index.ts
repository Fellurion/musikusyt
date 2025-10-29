import { DiscordBotClient } from './client/DiscordBotClient';
import { Logger } from './utils/Logger';

// Lade Encryption-Libraries explizit BEVOR Discord Voice initialisiert wird
async function loadEncryptionLibraries(): Promise<void> {
  try {
    // Versuche sodium-native zu laden
    require('sodium-native');
    Logger.info('sodium-native geladen');
  } catch (e) {
    try {
      // Fallback: libsodium-wrappers
      await require('libsodium-wrappers').ready;
      Logger.info('libsodium-wrappers geladen');
    } catch (e2) {
      Logger.warn('Keine Sodium-Library gefunden, verwende Fallback-Encryption');
    }
  }
}

async function main(): Promise<void> {
  try {
    // Lade Encryption-Libraries zuerst
    await loadEncryptionLibraries();
    
    const bot = new DiscordBotClient();
    await bot.start();
  } catch (error) {
    Logger.error('Kritischer Fehler beim Starten der Anwendung', error);
    process.exit(1);
  }
}

main();



