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

export const hashCode = (text = '') => {
  var hash = 0, i, chr;
  if (text.length === 0) return hash;
  for (i = 0; i < text.length; i++) {
    chr   = text.charCodeAt(i);
    hash  = ((hash << 5) - hash) + chr;
    hash |= 0;
  }
  return hash;
};

export const wait = (t) => new Promise((y, n) => setTimeout(() => y(), t));
