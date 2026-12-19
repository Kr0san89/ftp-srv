
class GeneralError extends Error {
  constructor(message, code = 400) {
    super(message);
    this.code = code;
    this.name = 'GeneralError';
  }
}

class SocketError extends Error {
  constructor(message, code = 500) {
    super(message);
    this.code = code;
    this.name = 'SocketError';
  }
}

class FileSystemError extends Error {
  constructor(message, code = 400) {
    super(message);
    this.code = code;
    this.name = 'FileSystemError';
  }
}

class ConnectorError extends Error {
  constructor(message, code = 400) {
    super(message);
    this.code = code;
    this.name = 'ConnectorError';
  }
}
class TimeoutError extends Error {
  constructor(message = 'Operation timed out', code = 425) {
    super(message);
    this.code = code;
    this.name = 'TimeoutError';
  }
}

module.exports = {
  SocketError,
  FileSystemError,
  ConnectorError,
  GeneralError,
  TimeoutError
};
