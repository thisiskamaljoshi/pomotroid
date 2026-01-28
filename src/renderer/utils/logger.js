const os = require('os')
const path = require('path')
const winston = require('winston')
require('winston-daily-rotate-file')

const { app } = require('@electron/remote')

app.setAppLogsPath(path.join(app.getPath('userData'), 'logs'))
const userDataPath = app.getPath('logs')

const jsonWithTimestamp = winston.format.combine(
  winston.format.timestamp(),
  winston.format.json()
)

const logger = winston.createLogger({
  defaultMeta: { hostname: os.hostname() },
  format: jsonWithTimestamp,
  transports: [
    new winston.transports.File({
      filename: path.join(userDataPath, 'pomotroid-error.log'),
      level: 'error'
    }),
    new winston.transports.DailyRotateFile({
      filename: path.join(userDataPath, 'pomotroid-%DATE%.log'),
      maxFiles: '14d'
    })
  ]
})

if (process.env.NODE_ENV !== 'production') {
  logger.add(
    new winston.transports.Console({
      format: winston.format.simple(),
      level: 'debug'
    })
  )
}

module.exports = { logger }
