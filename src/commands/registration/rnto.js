module.exports = {
  directive: 'RNTO',
  handler: async function ({log, command} = {}) {
    if (!this.renameFrom) return this.reply(503);

    if (!this.fs) return this.reply(550, 'File system not instantiated');
    if (!this.fs.rename) return this.reply(402, 'Not supported by file system');

    const from = this.renameFrom;
    const to = command.arg;

    try {
      await this.fs.rename(from, to);
      await this.reply(250);
      this.emit('RNTO', null, to);
    } catch (err) {
      log.error(err);
      this.emit('RNTO', err);
      await this.reply(550, err.message);
    }
    delete this.renameFrom;
  },
  syntax: '{{cmd}} <name>',
  description: 'Rename to'
};
