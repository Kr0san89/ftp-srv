
module.exports = {
  directive: 'SIZE',
  handler: async function ({log, command} = {}) {
    if (!this.fs) return this.reply(550, 'File system not instantiated');
    if (!this.fs.get) return this.reply(402, 'Not supported by file system');

    try {
      const fileStat = await this.fs.get(command.arg);
      return await this.reply(213, {message: fileStat.size});
    } catch (err) {
      log.error(err);
      return this.reply(550, err.message);
    }
  },
  syntax: '{{cmd}} <path>',
  description: 'Return the size of a file',
  flags: {
    feat: 'SIZE'
  }
};
