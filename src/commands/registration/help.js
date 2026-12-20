module.exports = {
  directive: 'HELP',
  handler: function ({command} = {}) {
    const registry = require('../registry');
    const directive = (command?.arg ?? '').trim().toUpperCase();
    if (directive) {
      if (!registry.hasOwnProperty(directive)) return this.reply(502, `Unknown command ${directive}.`);

      const {syntax, description} = registry[directive];
      const reply = [syntax.replace('{{cmd}}', directive), description];
      return this.reply(214, ...reply);
    } else {
      const keys = Object.keys(registry);
      const supportedCommands = [];
      for (let i = 0; i < keys.length; i += 5) {
        supportedCommands.push(keys.slice(i, i + 5).join('\t'));
      }
      return this.reply(211, 'Supported commands:', ...supportedCommands, 'Use "HELP [command]" for syntax help.');
    }
  },
  syntax: '{{cmd}} [<command>]',
  description: 'Returns usage documentation on a command if specified, else a general help document is returned',
  flags: {
    no_auth: true
  }
};
