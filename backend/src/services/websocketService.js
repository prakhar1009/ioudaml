const WebSocket = require('ws');

class WebSocketService {
  constructor() {
    this.clients = new Map();
    this.cantonWsUrl = process.env.CANTON_WS_URL || 'ws://localhost:7575';
  }

  initialize(server) {
    this.wss = new WebSocket.Server({ server, path: '/ws' });

    this.wss.on('connection', (ws, req) => {
      console.log('New WebSocket connection');

      ws.on('message', (message) => {
        try {
          const data = JSON.parse(message);
          this.handleMessage(ws, data);
        } catch (error) {
          console.error('WebSocket message error:', error);
        }
      });

      ws.on('close', () => {
        this.clients.forEach((value, key) => {
          if (value === ws) {
            this.clients.delete(key);
          }
        });
        console.log('WebSocket connection closed');
      });

      ws.on('error', (error) => {
        console.error('WebSocket error:', error);
      });

      ws.send(JSON.stringify({
        type: 'connected',
        message: 'Connected to Canton IOU WebSocket'
      }));
    });

    console.log('✅ WebSocket server initialized');
  }

  handleMessage(ws, data) {
    const { type, partyId } = data;

    if (type === 'subscribe' && partyId) {
      this.clients.set(partyId, ws);
      this.subscribeToCantonEvents(partyId);
      
      ws.send(JSON.stringify({
        type: 'subscribed',
        partyId: partyId
      }));
    }

    if (type === 'unsubscribe' && partyId) {
      this.clients.delete(partyId);
      
      ws.send(JSON.stringify({
        type: 'unsubscribed',
        partyId: partyId
      }));
    }
  }

  subscribeToCantonEvents(partyId) {
    console.log(`Subscribing to Canton events for party: ${partyId}`);
  }

  broadcastIOUUpdate(partyId, event) {
    const client = this.clients.get(partyId);
    
    if (client && client.readyState === WebSocket.OPEN) {
      client.send(JSON.stringify({
        type: 'iou_update',
        event: event
      }));
    }
  }

  broadcastToAll(message) {
    this.clients.forEach((ws) => {
      if (ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify(message));
      }
    });
  }
}

module.exports = new WebSocketService();
