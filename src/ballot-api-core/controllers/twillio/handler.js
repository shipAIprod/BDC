import twilio from 'twilio';
import IvrPrompt from '../../../models/ivr_prompt';
import ClearedPhoneNumber from '../../../models/cleared_phone_number';
import { publishToSNS, getUserInfoByPhoneNumber } from '../../services/publishToSNS';
import * as responseAction from '../../services/responseAction';
import * as userLib from '../../lib/user';
import * as pollLib from '../../../lib/poll';
import * as whitelistLib from '../../../lib/whitelist';
import * as response from '../../lib/response';
import * as feedbackLib from '../../lib/feedback';
import * as pollVotersLib from '../../lib/pollVoters';
import * as twilioService from '../../services/twilioService';

const twilioTextApiUrl = process.env.API_URL + 'receiveSMS';
const twilioTextGatedApiUrl = process.env.API_URL + 'receiveSMSGatedAccess';
const twilioCallApiUrl = process.env.API_URL + 'receiveCall';
const twilioCallGatedApiUrl = process.env.API_URL + 'receiveCallGatedAccess';

const defaultIVRPrompts = {
  welcome: 'https://static.digitaljoy.media/ivr/intro_welcome.mp3',
  thankYou: 'https://static.digitaljoy.media/ivr/thankyou.mp3',
  noActive: 'https://static.digitaljoy.media/ivr/no_active_poll.mp3',
  invalid: 'https://static.digitaljoy.media/ivr/invalid_response.mp3',
};

const defaultGatingText =
  'Your phone number does not appear on the eligible voter list. ' +
  'Please contact your affiliate leadership with questions.';

const getAudioPrompts = async (stationPhoneNumber) => {
  try {
    const data = await IvrPrompt.findOne({
      where: {
        phoneNumber: +stationPhoneNumber,
      },
      raw: true,
    });
    return data || defaultIVRPrompts;
  } catch (e) {
    console.log('getAudioPrompts failed', e);
    return defaultIVRPrompts;
  }
};

const respondToCallingUser = async (action, poll, callback) => {
  try {
    console.log('respondToCallingUser', action, poll);
    const prompts = await getAudioPrompts(action.accountId);
    console.log('respondToCallingUser prompts', prompts);
    let state = '';
    let responseType = action.type && action.type[0];
    let language = prompts.language || 'en-CA';
    if (!responseType) {
      if (!poll) {
        state = 'noActive';
      } else if (!action.feedback) {
        state = 'welcome';
      } else {
        state = 'invalid';
      }
    } else if (responseType === 'Vote') {
      if (poll.isActive) {
        state = 'thankYou';
      } else {
        state = 'noActive';
      }
    } else {
      state = 'invalid';
    }
    sendCall(state, prompts[state], language, poll, callback);
  } catch (e) {
    console.log('respondToCallingUser failed', e);
    callback(e);
  }
};

const sendCallText = (text) => {
  const client = new twilio.twiml.VoiceResponse();
  client.say(
    {
      voice: 'alice',
    },
    text,
  );
  return client.toString();
};

function sendCall(state, prompt, language, poll, callback = null) {
  const client = new twilio.twiml.VoiceResponse();
  console.log('sendCall', state, prompt, language, poll, callback);
  const CTAStrings = {
    'en-CA': {
      press: 'Press',
      for: 'for',
    },
    'es-MX': {
      press: 'Prensa',
      for: 'para',
    },
  };
  client.play({}, prompt);
  client.pause({
    length: 1,
  });
  if (['welcome', 'invalid'].indexOf(state) !== -1 && poll) {
    const getInput = client.gather({
      numDigits: 2,
      timeout: 4,
      finishOnKey: '#',
    });
    let pollText = poll.question + ' ';
    for (let i = 1; i <= poll.options.length; ++i) {
      pollText +=
        CTAStrings[language]['press'] +
        ' ' +
        i +
        ' ' +
        CTAStrings[language]['for'] +
        ' ' +
        poll.options[i - 1].text;
      if (i !== poll.options.length) {
        pollText += ', ';
      }
    }
    getInput.say(
      {
        voice: 'alice',
        language,
      },
      pollText,
    );
    client.redirect(twilioCallApiUrl);
  }

  console.log('sendCall:', client.toString());
  return callback(null, client.toString());
}

const getReplyMessage = async (action, poll, canVote = false) => {
  const textMessage = {
    body: '',
    to: action.voterId,
    from: action.accountId,
  };
  try {
    if (poll.generalLimit !== -1) {
      if (action.optionId) {
        if (!canVote) {
          return {
            ...textMessage,
            body: 'Already voted',
          };
        }
      } else {
        if (!canVote) {
          return {
            ...textMessage,
            body: 'Already voted',
          };
        }
      }
    }

  } catch (err) {
    console.error(err);
  }

  if (action.serviceSid) {
    textMessage.serviceSid = action.serviceSid;
  }
  if (!action.type) {
    textMessage.body = !poll
      ? 'Thank you for your interest, but there is currently no active poll'
      : 'Sorry, your response is invalid.';
    return textMessage;
  }

  textMessage.body =
    poll && poll.isActive
      ? poll.textReply || 'Thank you for your response.'
      : 'There is currently no active poll.';

  return textMessage;
};

async function sendMessage(textMessage, callback = null) {
  if (!textMessage.body.trim().length) return;
  const client = new twilio.twiml.MessagingResponse();
  try {
    if (textMessage.from) {
      const message = client.message();
      message.body(textMessage.body);
    } else {
      return callback('Sender information is missing');
    }
  } catch (e) {
    console.log('sendMessage error', e);
    return callback('Unable to send reply');
  }
  return callback(null, client.toString());
}

const processTwilioCall = async (event, callback) => {
  let isUsaNumber = false;
  if (event.body.To.length === 12 && event.body.To.startsWith('+')) {
    isUsaNumber = true;
  }

  event.body.To = event.body.To.replace(/^\+/, '');

  // Special case: For some US numbers, Twilio doesn't send the country code
  // Need to be careful in future as we add more countries (don't want them falling into this case)
  if (event.body.To.length === 10) {
    event.body.To = `1${event.body.To}`;
    isUsaNumber = true;
  }

  const poll = await pollLib.get.getByPhoneNumber(event.body.To, isUsaNumber);
  if (!poll) {
    console.log('[receiveCall] No active poll for To:', event.body.To);
    const action = responseAction.getForCallInput(null, event.body);
    await respondToCallingUser(action, null, callback);
    return;
  }
  if (!poll.SMS_ON) {
    console.log('[receiveCall] Call not enabled for To:', event.body.To);
    return callback();
  }
  let action = responseAction.getForCallInput(poll, event.body);
  const result = await publishToSNS(action, poll, { isUsaNumber });
  if (!result && action.type && action.type.length) {
    console.error('[receiveCall] publishToSNS null (DB/timeout?). To:', event.body.To, 'pollId:', poll.pollId);
  }
  await respondToCallingUser(action, poll, callback);
};

export const receiveTwilioCall = async (req, res) => {
  try {
    const event = {
      body: req.body,
      headers: req.headers,
    };

    event.body.To = event.body.To || event.body.Called;
    event.body.From = event.body.From || event.body.Caller;
    await validateTwilioInbound(event, twilioCallApiUrl);

    let responseSent = false;
    await processTwilioCall(event, (error, result) => {
      if (responseSent) return;

      if (error) {
        console.error('processTwilioCall error:', error);
        responseSent = true;
        return res.json(
          response.failure({
            status: 500,
            message: 'Internal server error processing call',
          }),
        );
      }
      if (result) {
        responseSent = true;
        res.set('Content-Type', 'text/xml');
        return res.send(result);
      }
    });

    if (!responseSent) {
      res.json(response.success({ message: 'Call received' }));
    }
  } catch (error) {
    console.error(`Failed to receive call: [${error.message}]`, error);
    res.json(
      response.failure({
        status: 400,
        message: error.message,
      }),
    );
  }
};

export const receiveTwilioCallGatedAccess = async (req, res) => {
  try {
    const event = {
      body: req.body,
      headers: req.headers,
    };

    event.body.To = event.body.To || event.body.Called;
    event.body.From = event.body.From || event.body.Caller;
    await validateTwilioInbound(event, twilioCallGatedApiUrl);
    const { To: recipientNumber, From: senderNumber, MessagingServiceSid: serviceSid } = event.body;

    if (!(await isClearedPhoneNumber({ recipientNumber, senderNumber, serviceSid }))) {
      res.set('Content-Type', 'text/xml');
      return res.send(sendCallText(defaultGatingText));
    }

    let responseSent = false;
    await processTwilioCall(event, (error, result) => {
      if (responseSent) return;

      if (error) {
        console.error('processTwilioCall error:', error);
        responseSent = true;
        return res.json(
          response.failure({
            status: 500,
            message: 'Internal server error processing gated call',
          }),
        );
      }
      if (result) {
        responseSent = true;
        res.set('Content-Type', 'text/xml');
        return res.send(result);
      }
    });

    if (!responseSent) {
      res.json(response.success({ message: 'Gated call received' }));
    }
  } catch (error) {
    console.error(`Failed to receive gated call: [${error.message}]`, error);
    res.json(
      response.failure({
        status: 400,
        message: error.message,
      }),
    );
  }
};

export const sendSMS = async function (req, res) {
  if (
    typeof req.body.from !== 'string' ||
    typeof req.body.to !== 'string' ||
    typeof req.body.message !== 'string' ||
    !req.body.message.trim().length ||
    !req.body.to.trim().length ||
    !req.body.from.trim().length
  ) {
    res.send(
      response.failure({
        status: 400,
        message: 'Missing parameters',
      }),
    );
    return;
  }
  const message = await twilioService.sendSMS(req.body.from, req.body.to, req.body.message);
  res.send(
    response.success({
      message: message.sid,
    }),
  );
};

const validateTwilioInbound = (event, url) =>
  new Promise((y, n) => {
    if (
      typeof event.body.To !== 'string' ||
      !event.body.To ||
      typeof event.body.From !== 'string' ||
      !event.body.From
    ) {
      n('Invalid Phone Number');
    } else if (!twilioService.validateTwilioAuth(event, url)) {
      n('Twilio auth failure');
    } else {
      y();
    }
  });

const normalizeSmsPhoneForWhitelist = (phoneNumber) => {
  if (typeof phoneNumber !== 'string') return '';
  const digitsOnly = phoneNumber.replace(/\D/g, '');
  if (!digitsOnly.length) return '';
  // Treat bare 10-digit numbers as US and normalize to NANP with leading 1.
  return digitsOnly.length === 10 ? `1${digitsOnly}` : digitsOnly;
};

const processTwilioSMS = async (event, context, callback) => {
  try {
    let isUsaNumber = false;
    if (!event.body.To) {
      return callback();
    }

    if (event.body.To.length === 12 && event.body.To.startsWith('+')) {
      isUsaNumber = true;
    }

    event.body.To = event.body.To.replace(/^\+/, '');
    event.body.From = event.body.From.replace(/^\+/, '');

    // Special case: For some US numbers, Twilio doesn't send the country code
    // Need to be careful in future as we add more countries (don't want them falling into this case)
    if (event.body.To.length === 10) {
      event.body.To = `1${event.body.To}`;
      isUsaNumber = true;
    }

    const t0 = Date.now();
    const poll = await pollLib.get.getByPhoneNumber(event.body.To, isUsaNumber);
    const getByPhoneNumberMs = Date.now() - t0;

    if (!poll) {
      console.log('[receiveSMS] No active poll for To:', event.body.To);
      return callback();
    }
    if (!poll.SMS_ON) {
      console.log('[receiveSMS] SMS not enabled for To:', event.body.To);
      return callback();
    }
    if (poll && poll.whitelistId) {
      const whitelist = await whitelistLib.getById(poll.whitelistId);
      if (whitelist && whitelist.participants) {
        const participants = whitelist.participants;
        const normalizedFrom = normalizeSmsPhoneForWhitelist(event.body.From);
        const found = participants.find(
          (p) => normalizeSmsPhoneForWhitelist(p.phone) === normalizedFrom
        );
        if (!found) {
          console.log(
            'From number not match with whitelist participants @ findPoll @processTwilioSMS',
          );
          return callback();
        }
      }
    }

    let action = responseAction.getForTextInput(poll, event.body);
    const { MessagingServiceSid: serviceSid } = event.body;
    if (
      typeof serviceSid === 'string' &&
      serviceSid.length &&
      process.env.TWILIO_MESSAGING_SID !== serviceSid
    ) {
      // @todo we might be forced to use messaging service, in that case remove this check
      action.serviceSid = serviceSid;
    }

    // ignore message if option not found for MC
    if (poll.type === 'poll' && !action.optionId) {
      console.log('Option not found for poll:', poll.id);
      return callback();
    }

    const t1 = Date.now();
    const result = await publishToSNS(action, poll, { isUsaNumber });
    const publishToSNSMs = Date.now() - t1;

    if (process.env.LOG_RECEIVE_SMS_TIMING === '1' || process.env.LOG_RECEIVE_SMS_TIMING === 'true') {
      console.log('[receiveSMS-timing]', JSON.stringify({ getByPhoneNumberMs, publishToSNSMs }));
    }

    if (!result) {
      console.error('[receiveSMS] publishToSNS null (DB/timeout?). To:', event.body.To, 'pollId:', poll && poll.pollId);
      return callback();
    }

    const { canVote } = result;
    if ((poll && poll.textReplyEnabled) || typeof poll === 'undefined') {
      const messageData = await getReplyMessage(action, poll, canVote);
      sendMessage(messageData, callback);
    }
  } catch (err) {
    console.error(err);
    callback();
  }
};

const getAccountsForClearedPhoneNumber = async (phoneNumber) => {
  try {
    const userInfo = await ClearedPhoneNumber.findAll({
      where: {
        phoneNumber: +phoneNumber,
      },
      raw: true,
    });
    return userInfo;
  } catch (e) {
    console.log('Error while getting accounts for cleared by phoneNumber', e);
    return null;
  }
};

const isClearedPhoneNumber = async ({ recipientNumber, senderNumber, serviceSid }) => {
  try {
    const userInfo = serviceSid
      ? await userLib.getByServiceSid(serviceSid)
      : await userLib.getByPhoneNumber(recipientNumber);
    const accounts = await getAccountsForClearedPhoneNumber(senderNumber);
    if (!accounts || !accounts.length) throw new Error('Sender is not cleared for any account');
    const account = accounts.find((account) => account.userId === userInfo.userId);
    if (!account) throw new Error('Sender is not cleared for selected account');
    return true;
  } catch (e) {
    return false;
  }
};

export const receiveTwilioSMS = async (req, res) => {
  try {
    const event = {
      body: req.body,
      headers: req.headers,
    };
    await validateTwilioInbound(event, twilioTextApiUrl);

    let responseSent = false;
    await processTwilioSMS(event, {}, (error, result) => {
      if (responseSent) return;

      if (error) {
        console.error('processTwilioSMS error:', error);
        responseSent = true;
        return res.json(
          response.failure({
            status: 500,
            message: 'Internal server error processing SMS',
          }),
        );
      }
      if (result) {
        responseSent = true;
        res.set('Content-Type', 'text/xml');
        return res.send(result);
      }
    });

    if (!responseSent) {
      res.json(response.success({ message: 'SMS received' }));
    }
  } catch (error) {
    const msg = error && error.message ? error.message : (typeof error === 'string' ? error : String(error));
    console.error(`Failed to receive SMS: [${msg}]`, error);
    res.json(
      response.failure({
        status: 400,
        message: msg,
      }),
    );
  }
};

export const receiveTwilioSMSGatedAccess = async (req, res) => {
  try {
    const event = {
      body: req.body,
      headers: req.headers,
    };

    await validateTwilioInbound(event, twilioTextGatedApiUrl);
    const { To: recipientNumber, From: senderNumber, MessagingServiceSid: serviceSid } = event.body;

    if (!(await isClearedPhoneNumber({ recipientNumber, senderNumber, serviceSid }))) {
      await twilioService.sendSMS(recipientNumber, senderNumber, defaultGatingText);
      return res.json(
        response.failure({
          status: 403,
          message: 'Gated access denied',
        }),
      );
    }

    let responseSent = false;
    await processTwilioSMS(event, {}, (error, result) => {
      if (responseSent) return;

      if (error) {
        console.error('processTwilioSMS error:', error);
        responseSent = true;
        return res.json(
          response.failure({
            status: 500,
            message: 'Internal server error processing gated SMS',
          }),
        );
      }
      if (result) {
        responseSent = true;
        res.set('Content-Type', 'text/xml');
        return res.send(result);
      }
    });

    if (!responseSent) {
      res.json(response.success({ message: 'Gated SMS received' }));
    }
  } catch (error) {
    const msg = error && error.message ? error.message : (typeof error === 'string' ? error : String(error));
    console.error(`Failed to receive gated SMS: [${msg}]`, error);
    res.json(
      response.failure({
        status: 400,
        message: msg,
      }),
    );
  }
};
