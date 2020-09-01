const request = require('request-promise-native');

export function ExtendableBuiltin(cls) {
  function ExtendableBuiltin(...args) { // eslint-disable-line no-shadow
    Reflect.apply(cls, this, args);
  }
  ExtendableBuiltin.prototype = Object.create(cls.prototype);
  Reflect.setPrototypeOf(ExtendableBuiltin, cls);

  return ExtendableBuiltin;
}

export function noop() {}


export const getRequest = (URL) =>
  request({
    method: 'GET',
    uri: URL,
    json: true
  });