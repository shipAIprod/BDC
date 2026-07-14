/* global describe, it, beforeEach */
// twilio is mocked centrally in test/setup.js (registered in require.cache before
// any test import). The mock factory returns a shared client singleton, so the
// client created inside twilioService is the same object we get here — stubbing
// its messages.create lets us assert the outgoing payload shape.
import { expect, sandbox } from '../../../test/setup';
import twilio from 'twilio';
import * as twilioService from './twilioService';

describe('twilioService (smoke)', () => {
  let messagesCreate;

  beforeEach(() => {
    sandbox.restore();
    const client = twilio(); // same singleton the service holds
    messagesCreate = sandbox.stub(client.messages, 'create').resolves({ sid: 'SM_test' });
  });

  it('sendSMS resolves and calls messages.create with { from, to, body }', async () => {
    const result = await twilioService.sendSMS('+15550000001', '+15550000002', 'hello world');

    expect(result).to.deep.equal({ sid: 'SM_test' });
    expect(messagesCreate).to.have.been.calledOnce;
    expect(messagesCreate.getCall(0).args[0]).to.deep.equal({
      from: '+15550000001',
      to: '+15550000002',
      body: 'hello world',
    });
  });

  it('sendSMSWithMessagingService calls messages.create with { messagingServiceSid, to, body }', async () => {
    const result = await twilioService.sendSMSWithMessagingService(
      'MG_service_sid',
      '+15550000003',
      'via messaging service',
    );

    expect(result).to.deep.equal({ sid: 'SM_test' });
    expect(messagesCreate).to.have.been.calledOnce;
    expect(messagesCreate.getCall(0).args[0]).to.deep.equal({
      messagingServiceSid: 'MG_service_sid',
      to: '+15550000003',
      body: 'via messaging service',
    });
  });
});
