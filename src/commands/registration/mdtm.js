const {format} = require('date-fns');
const {UTCDate} = require('@date-fns/utc');

module.exports = {
  directive: 'MDTM',
  handler: async function ({log, command} = {}) {
    if (!this.fs) return this.reply(550, 'File system not instantiated');
    if (!this.fs.get) return this.reply(402, 'Not supported by file system');

    try {
      const fileStat = await this.fs.get(command.arg);
      const modificationTime = format(new UTCDate(fileStat.mtime), 'yyyyMMddHHmmss.SSS');
      return await this.reply(213, modificationTime);
    } catch (err) {
      log.error(err);
      return this.reply(550, err.message);
    }
  },
  syntax: '{{cmd}} <path>',
  description: 'Return the last-modified time of a specified file',
  flags: {
    feat: 'MDTM'
  }
};
