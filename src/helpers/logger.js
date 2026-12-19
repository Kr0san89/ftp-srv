// Default logger: a thin wrapper around console. `console.trace` prints a stack trace,
// so trace maps to debug. `child` prefixes the bound context (id, ip, directive, ...).
const createConsoleLogger = (bindings = {}) => {
  const prefix = Object.keys(bindings).length
    ? [`[${Object.entries(bindings).map(([key, value]) => `${key}=${value}`).join(' ')}]`]
    : [];

  return {
    trace: (...args) => console.debug(...prefix, ...args),
    debug: (...args) => console.debug(...prefix, ...args),
    info: (...args) => console.info(...prefix, ...args),
    warn: (...args) => console.warn(...prefix, ...args),
    error: (...args) => console.error(...prefix, ...args),
    child: (extra) => createConsoleLogger({...bindings, ...extra}),
  };
};

module.exports = {createConsoleLogger};
