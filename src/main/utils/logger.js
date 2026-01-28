'use strict'

const os = require('os')
const path = require('path')
const fs = require('fs')
const { app } = require('electron')
const winston = require('winston')
require('winston-daily-rotate-file')

/* =======================
   LOG DIRECTORY
   ======================= */

const logDir = path.join(app.getPath('userData'), 'logs')

if (!fs.existsSync(logDir)) {
  fs.mkdirSync(logDir, { recursive: true })
}

/* =======================
   LOGGER
   ======================= */

const logger = winston.createLogger({
  level: 'info',
  defaultMeta: {
    hostname: os.hostname(),
    platform: os.platform()
  },
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.json()
  ),
  transports: [
    new winston.transports.File({
      filename: path.join(logDir, 'pomotroid-error.log'),
      level: 'error'
    }),
    new winston.transports.DailyRotateFile({
      filename: path.join(logDir, 'pomotroid-%DATE%.log'),
      datePattern: 'YYYY-MM-DD',
      maxFiles: '14d'
    })
  ]
})

/* =======================
   DEV CONSOLE LOGGING
   ======================= */

if (process.env.NODE_ENV !== 'production') {
  logger.add(
    new winston.transports.Console({
      format: winston.format.simple(),
      level: 'debug'
    })
  )
}

/* =======================
   HELPERS (MAIN ONLY)
   ======================= */

function getUserDataDir() {
  return app.getPath('userData')
}

function ensureDirectory(dirPath) {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true })
  }
}

/* =======================
   EXPORTS
   ======================= */

module.exports = {
  logger,
  getUserDataDir,
  ensureDirectory
}