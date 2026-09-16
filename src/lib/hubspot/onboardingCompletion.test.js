/* global describe, it, beforeEach */
process.env.HUBSPOT_API_KEY = process.env.HUBSPOT_API_KEY || 'test-hubspot-key';
process.env.NODE_ENV = process.env.NODE_ENV || 'test';

import { expect, sandbox } from '../../../test/setup';
import * as hubspotLib from './index';
import * as onboardingLib from '../onboarding';

describe('HubSpot onboarding completion trigger', () => {
  beforeEach(() => {
    sandbox.restore();
  });

  describe('hasOnboardingCompletionSignal', () => {
    it('is false for a contact that has never completed onboarding', () => {
      expect(hubspotLib.hasOnboardingCompletionSignal({
        properties: { email: 'alex@example.com' },
      })).to.equal(false);
    });

    it('is true once onboarding_completed_at is set', () => {
      expect(hubspotLib.hasOnboardingCompletionSignal({
        properties: { onboarding_completed_at: Date.now() },
      })).to.equal(true);
    });
  });

  describe('buildOnboardingHubSpotProperties', () => {
    it('sets onboarding_completed_at so Welcome can enroll after Get Started', () => {
      const completedAt = new Date('2026-09-16T12:00:00.000Z');
      const properties = hubspotLib.buildOnboardingHubSpotProperties({
        industry: 'consulting',
        usage: ['meeting'],
        goals: [],
        completedAt,
      });

      expect(properties.industry_sector).to.equal('Consulting');
      expect(properties.onboarding_completed_at).to.be.a('number');
      expect(properties.onboarding_synced_at).to.equal(properties.onboarding_completed_at);
      expect(properties).to.not.have.property('sign_up_date');
    });
  });

  describe('getOrCreateHubSpotCustomer', () => {
    const user = {
      name: 'Alex Rivera',
      email: 'alex@example.com',
      createdAt: new Date('2026-09-01T00:00:00.000Z'),
    };
    const plan = { name: 'Engage', length: 'month' };
    const userSettings = { activatingDate: new Date('2026-09-01T00:00:00.000Z') };

    it('updates an existing contact instead of creating a duplicate', async () => {
      const existing = { id: 'hs-1', properties: { email: user.email } };
      sandbox.stub(hubspotLib, 'findContactByEmail').resolves(existing);
      const createStub = sandbox.stub(hubspotLib, 'createCustomer').resolves({ id: 'hs-new' });

      const contact = await onboardingLib.getOrCreateHubSpotCustomer({
        user,
        plan,
        userSettings,
      });

      expect(contact).to.equal(existing);
      expect(createStub).to.not.have.been.called;
    });

    it('creates a contact only when none exists', async () => {
      const created = { id: 'hs-new', properties: { email: user.email } };
      sandbox.stub(hubspotLib, 'findContactByEmail').resolves(null);
      sandbox.stub(hubspotLib, 'createCustomer').resolves(created);

      const contact = await onboardingLib.getOrCreateHubSpotCustomer({
        user,
        plan,
        userSettings,
      });

      expect(contact).to.equal(created);
      expect(hubspotLib.createCustomer).to.have.been.calledOnce;
      const payload = hubspotLib.createCustomer.getCall(0).args[0];
      expect(payload.email).to.equal(user.email);
      expect(payload.createdAt).to.equal(user.createdAt);
    });
  });
});
