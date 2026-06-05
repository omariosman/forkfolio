type LogLevel = 'debug' | 'info' | 'warn' | 'error'

interface LogContext {
  [key: string]: unknown
}

class Logger {
  private isDevelopment = process.env.NODE_ENV === 'development'

  private formatMessage(level: LogLevel, message: string, context?: LogContext): string {
    const timestamp = new Date().toISOString()
    const contextStr = context ? ` ${JSON.stringify(context)}` : ''
    return `[${timestamp}] ${level.toUpperCase()}: ${message}${contextStr}`
  }

  debug(message: string, context?: LogContext) {
    if (this.isDevelopment) {
      console.debug(this.formatMessage('debug', message, context))
    }
  }

  info(message: string, context?: LogContext) {
    console.info(this.formatMessage('info', message, context))
  }

  warn(message: string, context?: LogContext) {
    console.warn(this.formatMessage('warn', message, context))
  }

  error(message: string, context?: LogContext) {
    console.error(this.formatMessage('error', message, context))
  }
}

export const logger = new Logger()

export function handleApiError(error: unknown): { message: string; status: number } {
  if (error instanceof Error) {
    logger.error(error.message, { name: error.name, stack: error.stack })
    
    if (error.message.includes('Unauthorized')) {
      return { message: 'Please log in to continue', status: 401 }
    }
    
    if (error.message.includes('not found')) {
      return { message: error.message, status: 404 }
    }
    
    return { message: error.message, status: 500 }
  }
  
  logger.error('Unknown error', { error })
  return { message: 'An unexpected error occurred', status: 500 }
}

export class AppError extends Error {
  constructor(
    message: string,
    public statusCode: number = 500,
    public isOperational: boolean = true
  ) {
    super(message)
    this.name = 'AppError'
    Error.captureStackTrace(this, this.constructor)
  }
}

export function errorResponse(message: string, status: number = 500) {
  return Response.json({ error: message }, { status })
}