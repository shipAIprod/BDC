/* global describe, it */
import { expect } from '../../test/setup';
import { publicPaths } from './express';

// Copy without the `g` flag so .test() isn't affected by lastIndex.
const nonGlobal = (re) => new RegExp(re.source, re.flags.replace('g', ''));
const isPublic = (method, path) =>
  publicPaths.some(({ url, methods }) => methods.includes(method) && nonGlobal(url).test(path));

describe('express public paths (JWT exemptions)', () => {
  it('has no /migrate entry', () => {
    const migrateEntries = publicPaths.filter(({ url }) => /migrate/i.test(url.source));
    expect(migrateEntries).to.deep.equal([]);
  });

  it('no longer exempts any migration route from the JWT check', () => {
    [
      '/api/v1/migrate/fillUserFeature',
      '/api/v1/migrate/listPhoneNumbers',
      '/api/v1/response/migrate/plan',
    ].forEach((path) => {
      expect(isPublic('GET', path), path).to.equal(false);
    });
  });

  it('keeps the neighbouring public entries', () => {
    expect(isPublic('GET', '/admin/migration')).to.equal(true);
    expect(isPublic('GET', '/api/v1/response/insert/limits')).to.equal(true);
    expect(isPublic('GET', '/api/user/acme/token')).to.equal(true); // guarded by authorizeAppUser instead
  });
});
