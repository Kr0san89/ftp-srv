const _ = require('lodash');
const {TimeoutError} = require('../../errors');
const getFileStat = require('../../helpers/file-stat');

// http://cr.yp.to/ftp/list.html
// http://cr.yp.to/ftp/list/eplf.html
module.exports = {
  directive: 'LIST',
  handler: async function ({log, command} = {}) {
    if (!this.fs) return this.reply(550, 'File system not instantiated');
    if (!this.fs.get) return this.reply(402, 'Not supported by file system');
    if (!this.fs.list) return this.reply(402, 'Not supported by file system');

    const simple = command.directive === 'NLST';

    const path = command.arg || '.';
    try {
      await this.connector.waitForConnection();
      this.commandSocket.pause();

      const stat = await this.fs.get(path);
      const files = stat.isDirectory() ? await this.fs.list(path) : [stat];

      const getFileMessage = (file) => {
        if (simple) return file.name;
        return getFileStat(file, _.get(this, 'server.options.file_format', 'ls'));
      };
      const fileList = files.map((file) => ({
        raw: true,
        message: getFileMessage(file),
        socket: this.connector.socket
      }));

      await this.reply(150);
      if (fileList.length) await this.reply({}, ...fileList);
      else await this.reply({socket: this.connector.socket, useEmptyMessage: true});
      await this.reply(226);
    } catch (err) {
      log.error(err);
      if (err instanceof TimeoutError) await this.reply(425, 'No connection established');
      else await this.reply(451, err.message || 'No directory');
    } finally {
      this.connector.end();
      this.commandSocket.resume();
    }
  },
  syntax: '{{cmd}} [<path>]',
  description: 'Returns information of a file or directory if specified, else information of the current working directory is returned'
};
