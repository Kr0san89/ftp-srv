const _ = require('lodash');
const getFileStat = require('../../helpers/file-stat');

module.exports = {
  directive: 'STAT',
  handler: async function (args = {}) {
    const {log, command} = args;
    const path = _.get(command, 'arg');
    if (path) {
      if (!this.fs) return this.reply(550, 'File system not instantiated');
      if (!this.fs.get) return this.reply(402, 'Not supported by file system');

      try {
        const stat = await this.fs.get(path);
        let code;
        let fileStats;
        if (stat.isDirectory()) {
          if (!this.fs.list) return await this.reply(402, 'Not supported by file system');
          code = 213;
          fileStats = await this.fs.list(path);
        } else {
          code = 212;
          fileStats = [stat];
        }

        const messages = fileStats.map((file) => ({
          raw: true,
          message: getFileStat(file, _.get(this, 'server.options.file_format', 'ls'))
        }));
        return await this.reply(code, 'Status begin', ...messages, 'Status end');
      } catch (err) {
        log.error(err);
        return this.reply(450, err.message);
      }
    } else {
      return this.reply(211, 'Status OK');
    }
  },
  syntax: '{{cmd}} [<path>]',
  description: 'Returns the current status'
};
