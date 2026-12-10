import * as util from "node:util"

enum LogLevel {
  DEBUG = 0,
  INFO = 1,
  WARN = 2,
  ERROR = 3
}

type LogLevelStrings = keyof typeof LogLevel

class Logger {
  private static currentLevel: LogLevel = Logger.getLogLevelFromEnv()

  private static getLogLevelFromEnv(): LogLevel {
    const envLevel = (
      process.env.LOG_LEVEL || "INFO"
    ).toUpperCase() as LogLevelStrings
    return LogLevel[envLevel] ?? LogLevel.INFO
  }

  private static shouldLog(level: LogLevel): boolean {
    return level >= this.currentLevel
  }

  private static formatMessage(
    level: LogLevelStrings,
    message: string,
    meta?: unknown
  ): string {
    const timestamp = new Date().toISOString()
    const metaStr = meta
      ? " " +
        util.inspect(meta, { depth: 5, colors: Boolean(process.stderr.isTTY) })
      : ""
    return `[${timestamp}] ${level}: ${message}${metaStr}`
  }

  static setLogLevel(level: LogLevelStrings) {
    this.currentLevel = LogLevel[level]
  }

  /**
   * Every level goes to stderr. On the stdio transport stdout carries the
   * JSON-RPC frames, so a log line there would corrupt the protocol stream.
   */
  private static write(
    level: LogLevel,
    name: LogLevelStrings,
    message: string,
    meta?: unknown
  ) {
    if (this.shouldLog(level)) {
      process.stderr.write(this.formatMessage(name, message, meta) + "\n")
    }
  }

  static debug(message: string, meta?: unknown) {
    this.write(LogLevel.DEBUG, "DEBUG", message, meta)
  }

  static info(message: string, meta?: unknown) {
    this.write(LogLevel.INFO, "INFO", message, meta)
  }

  static warn(message: string, meta?: unknown) {
    this.write(LogLevel.WARN, "WARN", message, meta)
  }

  static error(message: string, meta?: unknown) {
    this.write(LogLevel.ERROR, "ERROR", message, meta)
  }

  static getLevel(): LogLevelStrings {
    return LogLevel[this.currentLevel] as LogLevelStrings
  }
}

export default Logger
