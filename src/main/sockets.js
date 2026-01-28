'use strict'

const { ipcMain } = require('electron')
const { logger } = require('./utils/logger')
const WebSocket = require('ws')

let wss
let timerState = 'idle'

// Events
const GET_STATE = 'getState'
const ROUND_CHANGE = 'roundChange'

/* Handle a round change from the renderer */
ipcMain.on(ROUND_CHANGE, (_event, round) => {
  timerState = round

  const message = {
    event: ROUND_CHANGE,
    data: {
      state: timerState
    }
  }

  sendGlobalMessage(message)
})

/**
 * Handle an incoming websocket message
 * @param {WebSocket} ws - The client instance
 * @param {string} data - Raw websocket data
 */
function handleMessage(ws, data) {
  let parsedData

  try {
    parsedData = JSON.parse(data)
  } catch (err) {
    logger.error('Invalid websocket JSON', err)
    return
  }

  switch (parsedData.event) {
    case GET_STATE:
      sendMessage(ws, {
        event: GET_STATE,
        data: {
          state: timerState
        }
      })
      break

    default:
      logger.warn(`Unknown WS event: ${parsedData.event}`)
  }
}

/**
 * Send a websocket message to every connected client
 */
function sendGlobalMessage(data) {
  if (!wss) return

  const payload = JSON.stringify(data)

  wss.clients.forEach(client => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(payload)
    }
  })
}

/**
 * Send a websocket message to an individual client
 */
function sendMessage(ws, data) {
  ws.send(JSON.stringify(data))
}

/**
 * Initialize websocket server
 */
function init(port) {
  wss = new WebSocket.Server({ port })

  wss.on('connection', ws => {
    logger.info('New WebSocket connection')

    ws.on('message', data => {
      handleMessage(ws, data)
    })
  })

  wss.on('error', err => {
    logger.error('WebSocket error', err)
  })

  logger.info(`Initialized local websocket on ${port}`)
}

module.exports = {
  init,
  handleMessage,
  sendGlobalMessage,
  sendMessage
}
