const {Socket} = require('net');
const tls = require('tls');
const ip = require('neoip');
const {setTimeout: sleep} = require('timers/promises');
const Connector = require('./base');
const errors = require('../errors');
const {SocketError} = errors;

class Active extends Connector {
  constructor(connection) {
    super(connection);
    this.type = 'active';
  }

  async waitForConnection({timeout = 5000, delay = 250} = {}) {
    const deadline = Date.now() + timeout;
    while (!(this.dataSocket && this.dataSocket.connected)) {
      if (Date.now() >= deadline) throw new errors.TimeoutError();
      await sleep(delay);
    }
    return this.dataSocket;
  }

  setupConnection(host, port, family = 4) {
    const closeExistingServer = () => Promise.resolve(
      this.dataSocket ? this.dataSocket.destroy() : undefined);

    return closeExistingServer()
    .then(() => {
      if (!ip.isEqual(this.connection.commandSocket.remoteAddress, host)) {
        throw new SocketError('The given address is not yours', 500);
      }

      this.dataSocket = new Socket();
      this.dataSocket.on('error', (err) => this.server && this.server.emit('client-error', {connection: this.connection, context: 'dataSocket', error: err}));
      this.dataSocket.connect({host, port, family}, () => {
        this.dataSocket.pause();

        if (this.connection.secure) {
          const secureContext = tls.createSecureContext(this.server.options.tls);
          const secureSocket = new tls.TLSSocket(this.dataSocket, {
            isServer: true,
            secureContext
          });
          this.dataSocket = secureSocket;
        }
        this.dataSocket.connected = true;
      });
    });
  }
}
module.exports = Active;
