const {TimeoutError} = require('../../errors');

module.exports = {
  directive: 'STOR',
  handler: async function ({log, command} = {}) {
    if (!this.fs) return this.reply(550, 'File system not instantiated');
    if (!this.fs.write) return this.reply(402, 'Not supported by file system');

    const append = command.directive === 'APPE';
    const fileName = command.arg;

    try {
      await this.connector.waitForConnection();
      this.commandSocket.pause();

      const fsResponse = await this.fs.write(fileName, {append, start: this.restByteCount});
      let {stream, clientPath} = fsResponse;
      if (!stream && !clientPath) {
        stream = fsResponse;
        clientPath = fileName;
      }
      const serverPath = stream.path || fileName;

      const destroyConnection = (connection, reject) => (err) => {
        try {
          if (connection) {
            if (connection.writable) connection.end();
            connection.destroy(err);
          }
        } finally {
          reject(err);
        }
      };

      const streamPromise = new Promise((resolve, reject) => {
        stream.once('error', destroyConnection(this.connector.socket, reject));
        stream.once('finish', () => resolve());
      });

      const socketPromise = new Promise((resolve, reject) => {
        this.connector.socket.pipe(stream, {end: false});
        this.connector.socket.once('end', () => {
          if (stream.listenerCount('close')) stream.emit('close');
          else stream.end();
          resolve();
        });
        this.connector.socket.once('error', destroyConnection(stream, reject));
      });

      this.restByteCount = 0;

      const transferPromise = Promise.all([streamPromise, socketPromise]);
      transferPromise.catch(() => {});

      await this.reply(150);
      if (this.connector.socket) this.connector.socket.resume();
      await transferPromise;
      this.emit('STOR', null, serverPath);
      await this.reply(226, clientPath);
      if (stream.destroy) stream.destroy();
    } catch (err) {
      log.error(err);
      if (err instanceof TimeoutError) {
        await this.reply(425, 'No connection established');
      } else {
        this.emit('STOR', err);
        await this.reply(550, err.message);
      }
    } finally {
      this.connector.end();
      this.commandSocket.resume();
    }
  },
  syntax: '{{cmd}} <path>',
  description: 'Store data as a file at the server site'
};
