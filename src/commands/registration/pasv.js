const PassiveConnector = require('../../connector/passive');
const {isLocalIP} = require('../../helpers/is-local');

module.exports = {
  directive: 'PASV',
  handler: async function ({log} = {}) {
    if (!this.server.options.pasv_url) {
      return this.reply(502);
    }

    try {
      this.connector = new PassiveConnector(this);
      const server = await this.connector.setupServer();
      const {port} = server.address();
      let address = this.server.options.pasv_url;
      if (typeof address === "function") {
        address = await address(this.ip);
      } else if (isLocalIP(this.ip)) {
        // Allow connecting from local
        address = this.ip;
      }

      const host = address.replace(/\./g, ',');
      const portByte1 = port / 256 | 0;
      const portByte2 = port % 256;

      return await this.reply(227, `PASV OK (${host},${portByte1},${portByte2})`);
    } catch (err) {
      log.error(err);
      return this.reply(err.code || 425, err.message);
    }
  },
  syntax: '{{cmd}}',
  description: 'Initiate passive mode'
};
