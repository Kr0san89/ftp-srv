const {promises: fs} = require('fs');

const methods = [
  'stat',
  'readdir',
  'access',
  'unlink',
  'rmdir',
  'mkdir',
  'rename',
  'chmod'
];

module.exports = methods.reduce((obj, method) => {
  obj[method] = fs[method];
  return obj;
}, {});
