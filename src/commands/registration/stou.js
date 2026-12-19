const {handler: stor} = require('./stor');

module.exports = {
  directive: 'STOU',
  handler: async function (args) {
    if (!this.fs) return this.reply(550, 'File system not instantiated');
    if (!this.fs.get || !this.fs.getUniqueName) return this.reply(402, 'Not supported by file system');

    const fileName = args.command.arg;
    let name;
    try {
      await this.fs.get(fileName);
      name = await this.fs.getUniqueName(fileName);
    } catch {
      name = fileName;
    }
    args.command.arg = name;
    return stor.call(this, args);
  },
  syntax: '{{cmd}}',
  description: 'Store file uniquely'
};
