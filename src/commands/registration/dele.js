
module.exports = {
  directive: 'DELE',
  handler: async function ({log, command} = {}) {
    if (!this.fs) return this.reply(550, 'File system not instantiated');
    if (!this.fs.delete) return this.reply(402, 'Not supported by file system');

    try {
      await this.fs.delete(command.arg);
      return await this.reply(250);
    } catch (err) {
      log.error(err);
      return this.reply(550, err.message);
    }
  },
  syntax: '{{cmd}} <path>',
  description: 'Delete file'
};
