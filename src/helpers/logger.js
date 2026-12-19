// Default logger: a thin wrapper around console that only prints info, warn and error.
// trace and debug are no-ops. To get them, pass your own `log` option.
// `child` prefixes the bound context (id, ip, directive, ...).
const createConsoleLogger = (bindings = {}) => {
  const prefix = Object.keys(bindings).length
    ? [`[${Object.entries(bindings).map(([key, value]) => `${key}=${value}`).join(' ')}]`]
    : [];

  return {
    trace: () => {},
    debug: () => {},
    info: (...args) => console.info(...prefix, ...args),
    warn: (...args) => console.warn(...prefix, ...args),
    error: (...args) => console.error(...prefix, ...args),
    child: (extra) => createConsoleLogger({...bindings, ...extra}),
  };
};

module.exports = {createConsoleLogger};
