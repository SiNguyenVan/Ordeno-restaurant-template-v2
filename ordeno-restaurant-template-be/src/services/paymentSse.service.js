const HEARTBEAT_INTERVAL_MS = 20000;

class PaymentSseService {
  constructor() {
    this.clients = new Map();
  }

  addClient(orderCode, req, res) {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');
    if (typeof res.flushHeaders === 'function') {
      res.flushHeaders();
    }

    if (!this.clients.has(orderCode)) {
      this.clients.set(orderCode, new Set());
    }
    this.clients.get(orderCode).add(res);

    const heartbeat = setInterval(() => {
      if (!res.writableEnded) {
        res.write(': ping\n\n');
      }
    }, HEARTBEAT_INTERVAL_MS);

    const cleanup = () => {
      clearInterval(heartbeat);
      const orderClients = this.clients.get(orderCode);
      if (orderClients) {
        orderClients.delete(res);
        if (orderClients.size === 0) {
          this.clients.delete(orderCode);
        }
      }
    };

    req.on('close', cleanup);
    res.on('close', cleanup);
  }

  sendEvent(res, payload) {
    if (!res.writableEnded) {
      res.write(`data: ${JSON.stringify(payload)}\n\n`);
    }
  }

  notifyOrder(orderCode, payload) {
    const orderClients = this.clients.get(orderCode);
    if (!orderClients || orderClients.size === 0) {
      return;
    }

    for (const clientRes of orderClients) {
      this.sendEvent(clientRes, payload);
    }
  }
}

module.exports = new PaymentSseService();
