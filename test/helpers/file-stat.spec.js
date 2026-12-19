const {expect} = require('chai');
const sinon = require('sinon');

const fileStat = require('../../src/helpers/file-stat');
const errors = require('../../src/errors');
const withTimezones = require('./with-timezones');

describe('helpers // file-stat', function () {
  let sandbox;

  before(function () {
    sandbox = sinon.sandbox.create().usingPromise(Promise);
  });
  afterEach(function () {
    sandbox.restore();
  });

  const STAT = {
    name: 'test1',
    dev: 2114,
    ino: 48064969,
    mode: 33279,
    nlink: 1,
    uid: 85,
    gid: 100,
    rdev: 0,
    size: 527,
    blksize: 4096,
    blocks: 8,
    atime: 'Mon, 10 Oct 2017 23:24:11 GMT',
    mtime: 'Mon, 10 Oct 2017 23:24:11 GMT',
    ctime: 'Mon, 10 Oct 2017 23:24:11 GMT',
    birthtime: 'Mon, 10 Oct 2017 23:24:11 GMT',
    isDirectory: () => false
  };

  const STAT_OLD = {
    name: 'test2',
    dev: 2114,
    ino: 48064969,
    mode: 33279,
    nlink: 1,
    uid: 84,
    gid: 101,
    rdev: 0,
    size: 530,
    blksize: 4096,
    blocks: 8,
    atime: 'Mon, 10 Oct 2011 14:05:12 GMT',
    mtime: 'Mon, 10 Oct 2011 14:05:12 GMT',
    ctime: 'Mon, 10 Oct 2011 14:05:12 GMT',
    birthtime: 'Mon, 10 Oct 2011 14:05:12 GMT',
    isDirectory: () => false
  };

  describe('format - ls //', function () {
    it('formats correctly', () => {
      sandbox.useFakeTimers(new Date('Sept 10 2016').getTime());

      const format = fileStat(STAT, 'ls');
      expect(format).to.equal('-rwxrwxrwx 1 85 100          527 Oct 10 23:24 test1');
    });

    it('formats correctly for files over 6 months old', () => {
      const format = fileStat(STAT_OLD, 'ls');
      expect(format).to.equal('-rwxrwxrwx 1 84 101          530 Oct 10  2011 test2');
    });

    it('formats without some attributes', () => {
      const format = fileStat({
        name: 'missing stuff',
        mtime: 'Mon, 10 Oct 2011 14:05:12 GMT',
        isDirectory: () => true
      }, 'ls');
      expect(format).to.equal('drwxr-xr-x 1 1 1              Oct 10  2011 missing stuff');
    });
  });

  describe('format - ep //', function () {
    it('formats correctly', () => {
      const format = fileStat(STAT, 'ep');
      expect(format).to.equal('+i842.2dd69c9,s527,m1507677851,up777,r	test1');
    });
  });

  withTimezones(function () {
    const NOW = Date.UTC(2017, 2, 15, 12, 0, 0); // 2017-03-15T12:00:00Z

    const file = (mtime) => ({name: 'f', mtime, isDirectory: () => false});
    const lsLine = (date) => `-rwxr-xr-x 1 1 1 ${' '.repeat(12)} ${date} f`;

    beforeEach(function () {
      sandbox.useFakeTimers(NOW);
    });

    describe('format - ls //', function () {
      [
        ['recent file', '2017-01-05T03:07:09Z', 'Jan 05 03:07'],
        ['midnight UTC', '2017-02-01T00:00:00Z', 'Feb 01 00:00'],
        ['just before UTC midnight', '2017-02-10T23:30:00Z', 'Feb 10 23:30'],
        ['offset input is converted to UTC', '2017-02-11T00:30:00+02:00', 'Feb 10 22:30'],
        ['offset input crossing into next UTC day', '2017-02-10T23:30:00-05:00', 'Feb 11 04:30'],
        ['DST start instant (Europe)', '2017-03-26T01:30:00Z', 'Mar 26 01:30'],
        ['DST end instant (Europe)', '2016-10-30T00:30:00Z', 'Oct 30 00:30'],
        ['5 months 29 days old is still recent', '2016-09-15T12:00:01Z', 'Sep 15 12:00'],
        ['exactly 6 months old uses the year format', '2016-09-15T12:00:00Z', 'Sep 15  2016'],
        ['old file', 'Mon, 10 Oct 2011 14:05:12 GMT', 'Oct 10  2011'],
        ['old file on year end', '2015-12-31T23:59:59Z', 'Dec 31  2015'],
        ['future file', '2018-07-04T09:08:07Z', 'Jul 04 09:08']
      ].forEach(([name, mtime, expected]) => {
        it(`${name} (string input)`, () => {
          expect(fileStat(file(mtime), 'ls')).to.equal(lsLine(expected));
        });
      });

      it('accepts Date and number input', () => {
        const instant = Date.UTC(2017, 0, 5, 3, 7, 9);
        expect(fileStat(file(new Date(instant)), 'ls')).to.equal(lsLine('Jan 05 03:07'));
        expect(fileStat(file(instant), 'ls')).to.equal(lsLine('Jan 05 03:07'));
      });
    });

    describe('format - ep //', function () {
      [
        ['GMT string', 'Mon, 10 Oct 2017 23:24:11 GMT', 1507677851],
        ['ISO string with offset', '2017-10-11T01:24:11+02:00', 1507677851],
        ['one second after epoch', '1970-01-01T00:00:01Z', 1],
        ['DST start instant (Europe)', '2017-03-26T01:30:00Z', 1490491800],
        ['DST end instant (Europe)', '2017-10-29T00:30:00Z', 1509237000],
        ['year end', '2016-12-31T23:59:59Z', 1483228799]
      ].forEach(([name, mtime, expected]) => {
        it(`${name}`, () => {
          expect(fileStat(file(mtime), 'ep')).to.equal(`+m${expected},r\tf`);
        });
      });

      it('accepts Date and number input', () => {
        const instant = Date.UTC(2017, 9, 10, 23, 24, 11);
        expect(fileStat(file(new Date(instant)), 'ep')).to.equal('+m1507677851,r\tf');
        expect(fileStat(file(instant), 'ep')).to.equal('+m1507677851,r\tf');
      });
    });
  });

  describe('format - custom //', function () {
    it('fails on unknown format string', () => {
      const format = fileStat.bind(this, STAT, 'bad');
      expect(format).to.throw(errors.FileSystemError);
    });

    it('formats correctly', () => {
      function customerFormater(stat) {
        return [stat.gid, stat.name, stat.size].join('\t');
      }
      const format = fileStat(STAT, customerFormater);
      expect(format).to.equal('100\ttest1\t527');
    });
  });
});
