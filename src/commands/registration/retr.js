const {TimeoutError} = require('../../errors');

module.exports = {
  directive: 'RETR',
  handler: async function ({log, command} = {}) {
    if (!this.fs) return this.reply(550, 'File system not instantiated');
    if (!this.fs.read) return this.reply(402, 'Not supported by file system');

    const filePath = command.arg;

    try {
      await this.connector.waitForConnection();
      this.commandSocket.pause();

      const fsResponse = await this.fs.read(filePath, {start: this.restByteCount});
      let {stream, clientPath} = fsResponse;
      if (!stream && !clientPath) {
        stream = fsResponse;
        clientPath = filePath;
      }
      const serverPath = stream.path || filePath;

      const destroyConnection = (connection, reject) => (err) => {
        if (connection) connection.destroy(err);
        reject(err);
      };

      const eventsPromise = new Promise((resolve, reject) => {
        stream.on('data', (data) => {
          if (stream) stream.pause();
          if (this.connector.socket) {
            this.connector.socket.write(data, () => stream && stream.resume());
          }
        });
        stream.once('end', () => resolve());
        stream.once('error', destroyConnection(this.connector.socket, reject));

        this.connector.socket.once('error', destroyConnection(stream, reject));
      });

      this.restByteCount = 0;

      // Attach a handler now so a rejection during the 150 reply is not unhandled
      eventsPromise.catch(() => {});

      await this.reply(150);
      if (stream.resume()) this.connector.socket.resume();
      await eventsPromise;
      this.emit('RETR', null, serverPath);
      await this.reply(226, clientPath);
      if (stream.destroy) stream.destroy();
    } catch (err) {
      log.error(err);
      if (err instanceof TimeoutError) {
        await this.reply(425, 'No connection established');
      } else {
        this.emit('RETR', err);
        await this.reply(551, err.message);
      }
    } finally {
      this.connector.end();
      this.commandSocket.resume();
    }
  },
  syntax: '{{cmd}} <path>',
  description: 'Retrieve a copy of the file'
};
