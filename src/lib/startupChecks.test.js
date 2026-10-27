/* global describe, it */
import sinon from 'sinon';
import { expect } from '../../test/setup';
import { checkJwtSecrets } from './startupChecks';

describe('checkJwtSecrets (startup)', () => {
  const makeLogger = () => ({ error: sinon.spy() });

  it('does not log when the secrets are equal', () => {
    const logger = makeLogger();
    const ok = checkJwtSecrets({ APP_USER_JWT_SECRET: 'same-value', JWT_SECRET: 'same-value' }, logger);
    expect(ok).to.equal(true);
    expect(logger.error).to.not.have.been.called;
  });

  it('logs exactly one error, without the secret values, when they differ', () => {
    const logger = makeLogger();
    const ok = checkJwtSecrets({ APP_USER_JWT_SECRET: 'alpha-value', JWT_SECRET: 'beta-value' }, logger);
    expect(ok).to.equal(false);
    expect(logger.error).to.have.been.calledOnce;
    const message = logger.error.firstCall.args.join(' ');
    expect(message).to.include('APP_USER_JWT_SECRET').and.to.include('JWT_SECRET');
    expect(message).to.not.include('alpha-value');
    expect(message).to.not.include('beta-value');
  });

  it('names the unset variable when one is missing', () => {
    const logger = makeLogger();
    const ok = checkJwtSecrets({ JWT_SECRET: 'beta-value' }, logger);
    expect(ok).to.equal(false);
    expect(logger.error.firstCall.args[0]).to.include('unset: APP_USER_JWT_SECRET');
  });
});
