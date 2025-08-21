/**
 * Conditional logging utility that only logs in development mode
 */

const isDevelopment = import.meta.env.MODE === 'development' || import.meta.env.DEV

/**
 * Log a message only in development mode
 */
export const devLog = (...args: any[]) => {
  if (isDevelopment) {
    console.log(...args)
  }
}

/**
 * Log a warning only in development mode
 */
export const devWarn = (...args: any[]) => {
  if (isDevelopment) {
    console.warn(...args)
  }
}

/**
 * Log an error (always logs regardless of environment)
 */
export const devError = (...args: any[]) => {
  console.error(...args)
}

/**
 * Log debug information only in development mode
 */
export const devDebug = (...args: any[]) => {
  if (isDevelopment) {
    console.debug(...args)
  }
}

/**
 * Log API information only in development mode
 */
export const devApiLog = (message: string, data?: any) => {
  if (isDevelopment) {
    if (data) {
      console.log(`🔧 API: ${message}`, data)
    } else {
      console.log(`🔧 API: ${message}`)
    }
  }
}
