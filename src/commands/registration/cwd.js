const escapePath = require('../../helpers/escape-path');

module.exports = {
  directive: ['CWD', 'XCWD'],
  handler: async function ({log, command} = {}) {
    if (!this.fs) return this.reply(550, 'File system not instantiated');
    if (!this.fs.chdir) return this.reply(402, 'Not supported by file system');

    try {
      const cwd = await this.fs.chdir(command.arg);
      const path = cwd ? `"${escapePath(cwd)}"` : undefined;
      return await this.reply(250, path);
    } catch (err) {
      log.error(err);
      return this.reply(550, err.message);
    }
  },
  syntax: '{{cmd}} <path>',
  description: 'Change working directory'
};
