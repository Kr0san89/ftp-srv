const escapePath = require('../../helpers/escape-path');

module.exports = {
  directive: ['MKD', 'XMKD'],
  handler: async function ({log, command} = {}) {
    if (!this.fs) return this.reply(550, 'File system not instantiated');
    if (!this.fs.mkdir) return this.reply(402, 'Not supported by file system');

    try {
      const dir = await this.fs.mkdir(command.arg, { recursive: true });
      const path = dir ? `"${escapePath(dir)}"` : undefined;
      return await this.reply(257, path);
    } catch (err) {
      log.error(err);
      return this.reply(550, err.message);
    }
  },
  syntax: '{{cmd}} <path>',
  description: 'Make directory'
};
