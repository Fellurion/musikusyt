export class Logger {
  private static formatTimestamp(): string {
    const now = new Date();
    return now.toLocaleTimeString('de-DE', { 
      hour: '2-digit', 
      minute: '2-digit', 
      second: '2-digit' 
    });
  }

  public static info(message: string, ...args: any[]): void {
    console.log(`[${this.formatTimestamp()}] [INFO]`, message, ...args);
  }

  public static error(message: string, error?: any): void {
    console.error(`[${this.formatTimestamp()}] [ERROR]`, message);
    if (error) {
      console.error(error);
    }
  }

  public static warn(message: string, ...args: any[]): void {
    console.warn(`[${this.formatTimestamp()}] [WARN]`, message, ...args);
  }

  public static success(message: string, ...args: any[]): void {
    console.log(`[${this.formatTimestamp()}] [SUCCESS]`, message, ...args);
  }
}



