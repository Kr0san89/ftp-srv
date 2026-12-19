const {createConsoleLogger} = require('../../../src/helpers/logger');
const {expect} = require('chai');
const sinon = require('sinon');

const withTimezones = require('../../helpers/with-timezones');

const CMD = 'MDTM';
describe(CMD, function () {
  let sandbox;
  let log = createConsoleLogger();
  const mockClient = {
    reply: () => {},
    fs: {get: () => {}}
  };
  const cmdFn = require(`../../../src/commands/registration/${CMD.toLowerCase()}`).handler.bind(mockClient);

  beforeEach(() => {
    sandbox = sinon.sandbox.create().usingPromise(Promise);

    sandbox.stub(mockClient, 'reply').resolves();
    sandbox.stub(mockClient.fs, 'get').resolves({mtime: 'Mon, 10 Oct 2011 23:24:11 GMT'});
  });
  afterEach(() => {
    sandbox.restore();
  });

  describe('// check', function () {
    it('fails on no fs', () => {
      const badMockClient = {reply: () => {}};
      const badCmdFn = require(`../../../src/commands/registration/${CMD.toLowerCase()}`).handler.bind(badMockClient);
      sandbox.stub(badMockClient, 'reply').resolves();

      return badCmdFn()
      .then(() => {
        expect(badMockClient.reply.args[0][0]).to.equal(550);
      });
    });

    it('fails on no fs get command', () => {
      const badMockClient = {reply: () => {}, fs: {}};
      const badCmdFn = require(`../../../src/commands/registration/${CMD.toLowerCase()}`).handler.bind(badMockClient);
      sandbox.stub(badMockClient, 'reply').resolves();

      return badCmdFn()
      .then(() => {
        expect(badMockClient.reply.args[0][0]).to.equal(402);
      });
    });
  });

  it('. // successful', () => {
    return cmdFn({log, command: {directive: CMD}})
    .then(() => {
      expect(mockClient.reply.args[0][0]).to.equal(213);
      expect(mockClient.reply.args[0][1]).to.equal('20111010232411.000');
    });
  });

  withTimezones(function () {
    [
      ['GMT string', 'Mon, 10 Oct 2011 23:24:11 GMT', '20111010232411.000'],
      ['milliseconds are kept', '2017-03-26T01:30:00.123Z', '20170326013000.123'],
      ['epoch', new Date(0), '19700101000000.000'],
      ['Date object', new Date(Date.UTC(2017, 9, 29, 0, 30, 0)), '20171029003000.000'],
      ['DST start instant (Europe)', '2017-03-26T01:30:00Z', '20170326013000.000'],
      ['DST end instant (Europe)', '2017-10-29T00:30:00Z', '20171029003000.000'],
      ['positive offset input is converted to UTC', '2016-12-31T23:59:59+02:00', '20161231215959.000'],
      ['negative offset input rolls over the year in UTC', '2016-12-31T23:59:59-05:00', '20170101045959.000'],
      ['single digit fields are padded', '2017-01-05T03:07:09.005Z', '20170105030709.005']
    ].forEach(([name, mtime, expected]) => {
      it(`${name} // ${expected}`, () => {
        mockClient.fs.get.restore();
        sandbox.stub(mockClient.fs, 'get').resolves({mtime});

        return cmdFn({log, command: {directive: CMD}})
        .then(() => {
          expect(mockClient.reply.args[0]).to.deep.equal([213, expected]);
        });
      });
    });
  });

  it('. // unsuccessful', () => {
    mockClient.fs.get.restore();
    sandbox.stub(mockClient.fs, 'get').rejects(new Error());

    return cmdFn({log, command: {directive: CMD}})
    .then(() => {
      expect(mockClient.reply.args[0][0]).to.equal(550);
    });
  });
});
