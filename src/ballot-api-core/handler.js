import twilio from 'twilio';
import { get } from 'lodash';
import Poll from '../models/poll';
import Whitelist from '../models/whitelist';
import IvrPrompt from '../models/ivr_prompt';
import ClearedPhoneNumber from '../models/cleared_phone_number';
import User from '../models/user';
import sendGridHelper from 'sendgrid';
import { publishToSNS } from './publishToSNS';
import * as responseAction from './responseAction';
import * as Utils from './utils';
import BallotError from './lib/BallotError';
import errorHandler from './lib/errorHandler';
import * as userLib from './lib/user';
import * as voterLib from './lib/voter';
import * as voterPointsLib from './lib/voterPoints';
import * as voteLogsLib from './lib/voteLogs';
import * as pollGroupLib from './lib/pollGroup';
import * as pollLib from './lib/poll';
import * as webPollLib from './lib/webPoll';
import * as keywordLib from './lib/keywords';
import * as featureLib from './lib/feature';
import * as userTokenLib from './lib/userToken';
import * as trustedDomainLib from './lib/trustedDomains';
import * as recaptchaLib from './lib/recaptcha';
import * as response from './lib/response';
import * as gamingLib from './lib/gamification';
import * as feedbackLib from './lib/feedback';
import * as pollVotersLib from './lib/pollVoters';
import * as gameVoter from './game/voter';
import { isVoteAllowed } from './webVoting';
import * as twilioService from './twilioService';
import * as middlewareLib from './utils/middleware';
import sendgrid from 'sendgrid';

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

const producerModeLink = `${process.env.SERVER_LINK}/on-air/producer`;
const defaultGatingText =
  'Your phone number does not appear on the eligible voter list. ' +
  'Please contact your affiliate leadership with questions.';

const findPoll = async (toPhone) => {
  try {
    const poll = await Poll.findOne({
      where: {
        phoneNumber: +toPhone,
      },
      raw: true,
    });
    return poll;
  } catch (e) {
    return null;
  }
};

const findWhitelist = async (id) => {
  try {
    const whitelistItem = await Whitelist.findOne({
      where: {
        id: id,
      },
      raw: true,
    });
    return whitelistItem;
  } catch (e) {
    return null;
  }
};

const publishToSNSPromise = (action, poll) =>
  new Promise((y, n) => publishToSNS(action, poll, (err) => (err ? n(err) : y())));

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

const getReplyMessage = async (action, poll) => {
  console.log('getReplyMessage', action, poll);
  const textMessage = {
    body: '',
    to: action.voterId,
    from: action.accountId,
  };

  try {
    let totalVotes = 0;
    if (poll.generalLimit !== -1) {
      if (action.optionId) {
        totalVotes = await pollVotersLib.getPollVotesCount({
          voterId: action.voterId,
          pollId: poll.pollId,
        });
      } else {
        totalVotes = await feedbackLib.getVoterAnswersCount({
          voterId: action.voterId,
          userId: poll.userId,
          pollId: poll.pollId,
        });
      }
    }

    if (poll.generalLimit !== -1 && totalVotes >= poll.generalLimit) {
      return {
        ...textMessage,
        body: 'Already voted',
      };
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
    return sendMessage(textMessage, callback);
  }

  textMessage.body =
    poll && poll.isActive
      ? poll.textReply || 'Thank you for your response.'
      : 'There is currently no active poll.';

  return textMessage;
};

async function sendMessage(textMessage, callback = null) {
  console.log('sendMessage', textMessage);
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
  event.body.To = event.body.To.replace(/^\+/, '');
  // Special case: For some US numbers, Twilio doesn't send the country code
  // Need to be careful in future as we add more countries (don't want them falling into this case)
  if (event.body.To.length === 10) {
    event.body.To = `1${event.body.To}`;
  }

  const poll = await findPoll(event.body.To);
  if (!poll) {
    console.log('Query to DDB failed OR no active polls @ findPoll');
  }

  if (poll && !poll.SMS_ON) {
    return callback();
  }
  let action = responseAction.getForCallInput(poll, event.body);
  await publishToSNSPromise(action, poll);
  await respondToCallingUser(action, poll, callback);
};

export const receiveTwilioCall = async (event, context, callback, res) => {
  try {
    event.body.To = event.body.To || event.body.Called;
    event.body.From = event.body.From || event.body.Caller;
    await validateTwilioInbound(event, twilioCallApiUrl);
    await processTwilioCall(event, callback);

    res.json(response.success({ message: 'Call received' }));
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

export const receiveTwilioCallGatedAccess = async (event, context, callback, res) => {
  try {
    event.body.To = event.body.To || event.body.Called;
    event.body.From = event.body.From || event.body.Caller;
    await validateTwilioInbound(event, twilioCallGatedApiUrl);
    const { To: recipientNumber, From: senderNumber, MessagingServiceSid: serviceSid } = event.body;

    if (!(await isClearedPhoneNumber({ recipientNumber, senderNumber, serviceSid }))) {
      callback(null, sendCallText(defaultGatingText));
      res.send(
        response.failure({
          status: 403,
          message: 'Gated access denied',
        }),
      );
    }

    await processTwilioCall(event, callback);
    res.json(response.success({ message: 'Gated call received' }));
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

export const sendSMS = async function (event, context, callback, res) {
  if (
    typeof event.body.from !== 'string' ||
    typeof event.body.to !== 'string' ||
    typeof event.body.message !== 'string' ||
    !event.body.message.trim().length ||
    !event.body.to.trim().length ||
    !event.body.from.trim().length
  ) {
    callback('Missing parameters');
    res.send(
      response.failure({
        status: 400,
        message: 'Missing parameters',
      }),
    );
  }
  const message = await twilioService.sendSMS(event.body.from, event.body.to, event.body.message);
  callback(null, message.sid);
  res.send(
    response.success({
      message: message.sid,
    }),
  );
};

const validateTwilioInbound = (event, url) =>
  new Promise((y, n) => {
    console.log('validateTwilioInbound', JSON.stringify(event));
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

const processTwilioSMS = async (event, context, callback) => {
  try {
    if (!event.body.To) {
      return callback();
    }
    event.body.To = event.body.To.replace(/^\+/, '');
    event.body.From = event.body.From.replace(/^\+/, '');

    // Special case: For some US numbers, Twilio doesn't send the country code
    // Need to be careful in future as we add more countries (don't want them falling into this case)
    if (event.body.To.length === 10) {
      event.body.To = `1${event.body.To}`;
    }
    const poll = await findPoll(event.body.To);
    if (!poll) {
      console.log('Query to DDB failed OR no active polls @ findPoll');
    }
    if (poll && !poll.SMS_ON) {
      return callback();
    }
    if (poll && poll.whitelistId) {
      const whitelist = await findWhitelist(poll.whitelistId);
      if (whitelist && whitelist.participants) {
        const participants = JSON.parse(whitelist.participants);
        const found = participants.find((p) => p.phone.replace(/^\+/, '') === event.body.From);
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
    if (poll && poll.type === 'poll' && !action.optionId) return callback();

    await publishToSNSPromise(action, poll);
    if ((poll && poll.textReplyEnabled) || typeof poll === 'undefined') {
      const messageData = await getReplyMessage(action, poll);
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

export const receiveTwilioSMS = async (event, context, callback, res) => {
  try {
    await validateTwilioInbound(event, twilioTextApiUrl);
    await processTwilioSMS(event, context, callback);

    res.json(response.success({ message: 'SMS received' }));
  } catch (error) {
    console.error(`Failed to receive SMS: [${error.message}]`, error);
    res.json(
      response.failure({
        status: 400,
        message: error.message,
      }),
    );
  }
};

export const receiveTwilioSMSGatedAccess = async (event, context, callback, res) => {
  try {
    await validateTwilioInbound(event, twilioTextGatedApiUrl);
    const { To: recipientNumber, From: senderNumber, MessagingServiceSid: serviceSid } = event.body;

    if (!(await isClearedPhoneNumber({ recipientNumber, senderNumber, serviceSid }))) {
      await twilioService.sendSMS(recipientNumber, senderNumber, defaultGatingText);
      res.send(
        response.failure({
          status: 403,
          message: 'Gated access denied',
        }),
      );
    }

    await processTwilioSMS(event, context, callback);
    res.json(response.success({ message: 'Gated SMS received' }));
  } catch (error) {
    console.error(`Failed to receive gated SMS: [${error.message}]`, error);
    res.json(
      response.failure({
        status: 400,
        message: error.message,
      }),
    );
  }
};

function getRandom(length) {
  return Math.floor(Math.pow(10, length - 1) + Math.random() * 9 * Math.pow(10, length - 1));
}

function createOptions() {
  let text = '';
  let possibleChar = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
  for (let i = 0; i < 3; i++) {
    text += possibleChar.charAt(Math.floor(Math.random() * possibleChar.length));
  }
  return text;
}

const emailData = {
  '75percent': {
    subject: '[WARNING] 75% Of Monthly Digital Joy Responses Used',
    bodyText: `Hello! <br><br>
      75% of your monthly SMS / Web responses available for your current plan have been exhausted.<br>
      In order to continue receiving votes without interruptions, please upgrade your plan as soon as possible.<br>
      <br><br>
      Thank you,<br>
      Digital Joy Polling Team.`,
  },
  '100percent': {
    subject: '[CRITICAL] Monthly Digital Joy Responses Exhausted',
    bodyText:
      `Hello!<br><br>
      You have used up all of your monthly responses available for your current plan. ` +
      `Please upgrade as soon as possible to continue receiving votes.<br>
      Thank you for using Digital Joy.<br>
      <br><br>
      Best Regards,<br>
      Digital Joy Polling Team.`,
  },
};

function updateNotification(userId, type) {
  const notificationObj = {};
  notificationObj[type] = true;

  User.update(
    { notification: notificationObj },
    {
      where: { userId },
    },
  )
    .then(([rowsUpdated, [updatedUser]]) => {
      if (rowsUpdated === 0) {
        console.log('failed to update notification object in user-info');
      } else {
        console.log(null, 'notification object updated');
      }
    })
    .catch((err) => {
      console.log('failed to update notification object in user-info', err);
    });
}

export const sendEmail = function (event, context, callback) {
  let data = JSON.parse(event.Records[0].Sns.Message);
  let emailType = data.emailType;
  let emailTo = data.emailTo;
  let userId = data.userId;

  if (!emailType || !emailData[emailType] || !emailTo) {
    return callback('email type or user email is not defined');
  }
  let fromEmail = new sendGridHelper.Email('support@digitaljoy.media');
  let subject = emailData[emailType].subject;
  let bodyText = emailData[emailType].bodyText;
  let content = new sendGridHelper.Content('text/html', bodyText);
  fromEmail.name = 'Digital Joy Support';
  emailTo = new sendGridHelper.Email(emailTo);
  let mail = new sendGridHelper.Mail(fromEmail, subject, emailTo, content);

  const sg = sendgrid(process.env.SENDGRID_API_KEY);
  let request = sg.emptyRequest({
    method: 'POST',
    path: '/v3/mail/send',
    body: mail.toJSON(),
  });

  sg.API(request, function (error, response) {
    if (error) {
      return callback(error);
    }
    updateNotification(userId, emailType);
    return callback(null, 'mail sent');
  });
};

export const logWebFeedback = async (event, res) => {
  try {
    console.log('logWebFeedback: ', JSON.stringify(event.body));
    const { pollId: _pollId, message, voterId, recaptchaToken } = event.body;
    const pollId = _pollId && Number(_pollId);
    if (isNaN(pollId) || !message || !message.trim().length || !voterId || !voterId.trim().length) {
      res.send(
        response.failure({
          status: 400,
          message: 'Missing parameters',
        }),
      );
    }

    const request = {
      pollId,
      voterId,
      source: 'WEB',
      feedback: message.trim(),
      type: ['Feedback'],
      dateTime: new Date().toUTCString(),
    };

    const poll = await webPollLib.getByPollId(pollId);

    const canVote = await isVoteAllowed({ voterId, pollId, userId: poll.userId });

    if (!canVote) {
      throw new BallotError({
        message: 'Already voted',
        id: 'VOTE_NOT_ALLOWED',
        statusCode: 403,
      });
    }

    if (!poll) {
      res.send(
        response.failure({
          status: 404,
          message: 'Poll not found',
        }),
      );
    }

    request.userId = poll.userId;
    request.accountId = poll.userId;
    request.accountIdType = 'userId';

    const { captchaEnabled } = await featureLib.getByUserId(+request.userId);
    captchaEnabled && (await recaptchaLib.checkVoteRecaptchaToken(recaptchaToken));

    await Utils.publishToSNSPromise(request, poll);
    res.send(
      response.success({
        status: 200,
        message: 'Received web feedback',
      }),
    );
  } catch (err) {
    console.error(`Failed to log web feedback: [${err.message}]`, err);
    res.send(
      response.failure({
        status: 500,
        message: err.message,
      }),
    );
  }
};

export const logAudienceQuestion = async function (event, context, callback, res) {
  try {
    const { feedback, voterId, accountName, authorName, authorEmail } = event.body;

    if (
      !accountName ||
      !feedback ||
      !feedback.trim().length ||
      !voterId ||
      !voterId.trim().length
    ) {
      res.send(
        response.failure({
          status: 400,
          message: 'Missing parameters',
        }),
      );
    }
    const user = await userLib.getByAccountName(accountName);
    if (!user) {
      throw new BallotError({
        message: 'User not found',
        id: 'LOG_AUDIENCE_QUESTION',
        statusCode: 404,
      });
    }
    const request = {
      userId: +user.userId,
      accountId: +user.userId,
      accountIdType: 'userId',
      authorName: authorName || 'Anonymous',
      authorEmail: authorEmail || '',
      voterId,
      feedback,
      voteCount: 0,
      pollId: -1,
      source: 'WEB',
      feedbackType: 'audienceQa',
      type: ['Feedback'],
      accountName,
    };
    await publishToSNSPromise(request, null);
    res.send(response.success({ voterId }));
  } catch (e) {
    await errorHandler(e);
    res.send(response.failure(e));
  }
};

export const getVoterRank = async (event, res) => {
  try {
    const {
      requestContext: {
        authorizer: { principalId: voterId },
      },
      queryStringParameters: { accountName },
    } = event;

    const voters = await gameVoter.getAll(accountName, true);
    const voter = voters.find((voter, index) => {
      if (voter.voterId === voterId) {
        voter.rank = index + 1;
        return true;
      }
    });
    res.send(response.success((voter || {}).rank));
  } catch (e) {
    await errorHandler(e);
    res.send(response.failure(e));
  }
};

export const getVoterData = async (event, res) => {
  try {
    const {
      requestContext: {
        authorizer: { principalId: voterId },
      },
    } = event;
    console.log('getVoterData', voterId);
    if (!voterId)
      throw new BallotError({
        message: 'Missing parameters',
        id: 'GET_USER_DATA',
        statusCode: 400,
      });
    const { name, email, picture, accountName } = await voterLib.getVoterById(voterId);
    const voterPoints = await voterPointsLib.getVoterPoints(voterId);

    res.send(
      response.success({
        voterId,
        name,
        email,
        picture,
        points: (voterPoints || { points: 0 }).points,
        accountName,
      }),
    );
  } catch (e) {
    await errorHandler(e);
    res.send(response.failure(e));
  }
};

export const getUserVotes = async (event, res) => {
  try {
    const {
      requestContext: {
        authorizer: { principalId: voterId },
      },
      queryStringParameters: { pollId },
    } = event;
    if (!voterId || !+pollId)
      throw new BallotError({
        message: 'missing parameters',
        id: 'GET_USER_VOTES',
        statusCode: 400,
      });
    res.send(
      response.success(
        await voteLogsLib.getUserVotesByPollId({
          voterId,
          pollId: +pollId,
        }),
      ),
    );
  } catch (e) {
    await errorHandler(e);
    res.send(response.failure(e));
  }
};

export const getUserVotesSummary = async (event, res) => {
  try {
    const {
      requestContext: {
        authorizer: { principalId: voterId },
      },
      pathParameters: { pollGroupId },
    } = event;
    if (!voterId || !pollGroupId)
      throw new BallotError({
        message: 'missing parameters',
        id: 'GET_USER_VOTE_SUMMARY',
        statusCode: 400,
      });

    const { accountName } = await voterLib.getVoterById(voterId);

    const { pollIds } = await pollGroupLib.getPollGroupById(pollGroupId);

    const summary = [];
    await Promise.all(
      pollIds.map(async (pollId) => {
        const poll = await webPollLib.getByPollId(+pollId);
        const voteData = await voteLogsLib.getUserLastVoteByPollId({
          voterId: voterId,
          pollId: +pollId,
        });

        if (poll) {
          poll.questions.forEach((question) => {
            let correct = false;
            let answerText = '';
            if (voteData) {
              if (voteData.optionId) {
                answerText = question.options.find((x) => x.id === voteData.optionId).text;
                if (poll.correctOptionId && voteData.optionId === poll.correctOptionId) {
                  correct = true;
                }
              }
              if (voteData.answer) {
                answerText = voteData.answer;
                if (
                  poll.correctAnswerText &&
                  voteData.answer.toLowerCase() === poll.correctAnswerText.toLowerCase()
                ) {
                  correct = true;
                }
              }
            }

            summary.push({
              pollId: pollId,
              questionId: question.id,
              questionText: question.text,
              answerText: answerText,
              correct: correct,
              correctAnswerText: poll.correctAnswerText,
              correctOptionId: poll.correctOptionId,
              storyLinkImage: poll.storyLinkImage,
              storyLinkText: poll.storyLinkText,
              storyLinkURL: poll.storyLinkURL,
            });
          });
        }
      }),
    );

    const allVoters = await voterPointsLib.getVotersRanked(accountName);
    const totalPosition = allVoters.findIndex((x) => x.voterId === voterId) + 1;
    const totalParticipants = allVoters.length;

    const quizVoters = allVoters.filter((x) => x.pollGroupsPoints.hasOwnProperty(pollGroupId));

    const quizPosition = quizVoters.findIndex((x) => x.voterId === voterId) + 1;
    const quizParticipants = quizVoters.length;

    res.send(
      response.success({
        detail: summary.sort((a, b) => a.pollId - b.pollId),
        quizPosition: quizPosition,
        quizParticipants: quizParticipants,
        totalPosition: totalPosition,
        totalParticipants: totalParticipants,
      }),
    );
  } catch (e) {
    await errorHandler(e);
    res.send(response.failure(e));
  }
};

export const getLeaderboard = async (req, res) => {
  try {
    const accountName = req.accountName;
    const pageNumber = req.query.pageNumber || 1;
    const limit = req.query.limit || 5;
    if (req.service === 'ping') {
      return [];
    }
    const voters = await gameVoter.getAll(accountName, true);
    res.send(
      response.success(
        voters
          .slice((pageNumber - 1) * limit, pageNumber * limit)
          .map(({ name, points, voterId, picture }) => ({
            name,
            points,
            picture,
            voterId,
          })),
      ),
    );
  } catch (e) {
    await errorHandler(e);
    res.send(response.failure(e));
  }
};

// @todo: expose more fields than the leaderboard
export const getVoterDirectory = async (req, res) => {
  try {
    const userId = req.user.id;
    const pageNumber = req.query.pageNumber || 1;
    const limit = req.query.limit || 5;

    const { accountName } = await userLib.getById(userId);

    console.log('🚀 ~ getVoterDirectory ~ accountName:', accountName);
    const voters = await gameVoter.getAll(accountName);
    const votersCount = voters.length;
    res.send(
      response.success({
        count: votersCount,
        voters: voters
          .slice((pageNumber - 1) * limit, pageNumber * limit)
          .map(
            ({
              name,
              email,
              extras,
              points,
              voterId,
              picture,
              provider,
              lastLoginDate,
              birthday,
            }) => ({
              name,
              email,
              extras,
              points,
              voterId,
              picture,
              provider,
              lastLoginDate,
              birthday,
            }),
          ),
      }),
    );
  } catch (e) {
    await errorHandler(e);
    res.send(response.failure(e));
  }
};

// @todo: Future, add ability to pick a winner per pollGroup
export const getRandomWinner = async (event, res) => {
  try {
    const {
      requestContext: {
        authorizer: { principalId: userId },
      },
      queryStringParameters: { range, strategy },
    } = event;

    const { accountName } = await userLib.getById(userId);

    let dateStart = new Date();

    if (range === 'day') {
      dateStart.setUTCHours(0, 0, 0, 0);
    } else if (range === 'week') {
      dateStart.setDate(dateStart.getDate() - 7);
    } else if (range === 'month') {
      dateStart.setDate(dateStart.getDate() - 30);
    } else if (range === 'year') {
      dateStart.setDate(dateStart.getDate() - 365);
    } else {
      dateStart.setDate(dateStart.getDate() - 9999999);
    }

    const voters = await gameVoter.getAll(accountName);
    res.send(
      response.success(
        gamingLib.getWinner({
          voters,
          strategy,
          dateStart,
        }),
      ),
    );
  } catch (e) {
    await errorHandler(e);
    res.send(response.failure(e));
  }
};

// @todo find better place/file for this function
const getAccountName = (path) => {
  try {
    const { accountName } = path;
    if (!accountName || typeof accountName !== 'string') {
      throw new BallotError({
        message: 'Missing parameters',
        id: 'GET_ACCOUNT_NAME',
        statusCode: 400,
      });
    }
    return accountName;
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'GET_ACCOUNT_NAME',
      statusCode: 400,
    });
  }
};

export const getActivePollIdByAccountName = async (event, res) => {
  try {
    const accountName = getAccountName(event.params);
    const user = await userLib.getByAccountName(accountName);
    if (!user) {
      throw new BallotError({
        message: 'User not found',
        id: 'GET_ACTIVE_POLL_ID_BY_ACCOUNT_NAME',
        statusCode: 404,
      });
    }
    let poll = await pollLib.getActivePollIdByUserId(+user.userId);
    const { whitelistId } = await pollLib.getById(poll.pollId);
    poll.whitelistId = whitelistId;

    res.send(response.success(poll));
  } catch (e) {
    await errorHandler(e);
    res.send(response.failure(e));
  }
};

export const getUserFeatures = async (event, res) => {
  try {
    const accountName = getAccountName(event.params);
    const user = await userLib.getByAccountName(accountName);
    if (!user) {
      throw new BallotError({
        message: 'User not found',
        id: 'GET_USER_FEATURES',
        statusCode: 404,
      });
    }
    res.send(response.success(await featureLib.getByUserId(+user.userId)));
  } catch (e) {
    await errorHandler(e);
    res.send(response.failure(e));
  }
};

const getEnabledLinks = (token, permissions) => {
  return {
    producerMode: permissions.producerMode ? `${producerModeLink}?token=${token}` : null,
  };
};

export const generateUserToken = async (event, res) => {
  try {
    const accountName = getAccountName(event.params);
    const user = await userLib.getByAccountName(accountName);
    if (!user) {
      throw new BallotError({
        message: 'User not found',
        id: 'GENERATE_USER_TOKEN',
        statusCode: 404,
      });
    }
    const permissions = {
      producerMode: true,
    };
    const userToken = await userTokenLib.generateUserToken(+user.userId, permissions);
    res.send(
      response.success({
        userTokenId: userToken.userTokenId,
        enabledLinks: userToken.token && getEnabledLinks(userToken.token, permissions),
      }),
    );
  } catch (e) {
    await errorHandler(e);
    res.send(response.failure(e));
  }
};

export const getUserToken = async (event) => {
  try {
    const { token } = event.path;
    if (!token) {
      throw new BallotError({
        message: 'Missing Parameters',
        id: 'GET_USER_TOKEN',
        statusCode: 400,
      });
    }
    const userToken = await userTokenLib.getUserToken(token);
    if (!userToken) {
      throw new BallotError({
        message: 'Unauthorized',
        id: 'GET_USER_TOKEN',
        statusCode: 401,
      });
    }
    if (new Date().getTime() > new Date(userToken.expiresAt).getTime()) {
      throw new BallotError({
        message: 'Expired Token',
        id: 'GET_USER_TOKEN',
        statusCode: 401,
      });
    }
    return {
      userId: userToken.userId,
      producerMode: userToken.producerMode,
      userTokenId: userToken.userTokenId,
      enabledLinks:
        userToken.token &&
        getEnabledLinks(userToken.token, { producerMode: userToken.producerMode }),
    };
  } catch (e) {
    await errorHandler(e);
  }
};

export const getTokenByAccountName = async (event, res) => {
  try {
    const accountName = getAccountName(event.params);
    const user = await userLib.getByAccountName(accountName);
    if (!user) {
      throw new BallotError({
        message: 'User not found',
        id: 'GET_USER_TOKEN',
        statusCode: 404,
      });
    }
    const userToken = await userTokenLib.getTokenByUser(+user.userId);
    res.send(
      response.success(
        !userToken
          ? {}
          : {
              producerMode: userToken.producerMode,
              userTokenId: userToken.userTokenId,
              enabledLinks:
                userToken.token &&
                getEnabledLinks(userToken.token, { producerMode: userToken.producerMode }),
              expired: new Date().getTime() > new Date(userToken.expiresAt).getTime(),
            },
      ),
    );
  } catch (e) {
    await errorHandler(e);
    res.send(response.failure(e));
  }
};

export const deleteUserToken = async (event, res) => {
  try {
    const accountName = getAccountName(event.params);
    const user = await userLib.getByAccountName(accountName);
    if (!user) {
      throw new BallotError({
        message: 'User not found',
        id: 'DELETE_USER_TOKEN',
        statusCode: 404,
      });
    }
    const { userTokenId } = event.path;
    if (!userTokenId) {
      throw new BallotError({
        message: 'Missing Parameters',
        id: 'DELETE_USER_TOKEN',
        statusCode: 400,
      });
    }
    const userToken = await userTokenLib.getUserTokenById(userTokenId);
    if (!userToken) {
      throw new BallotError({
        message: 'Token not found',
        id: 'DELETE_USER_TOKEN',
        statusCode: 404,
      });
    }
    res.send(response.success(await userTokenLib.deleteUserToken(+user.userId, userToken.token)));
  } catch (e) {
    await errorHandler(e);
    res.send(response.failure(e));
  }
};

export const getPollResultsById = async (event, res) => {
  try {
    const { pollId } = event.path;
    if (isNaN(Number(pollId))) {
      throw new BallotError({
        message: 'Missing parameters',
        id: 'GET_POLL_RESULTS_BY_ID',
        statusCode: 400,
      });
    }
    res.send(response.success(await pollLib.getResults(pollId)));
  } catch (e) {
    await errorHandler(e);
    res.send(response.failure(e));
  }
};

export const getPollSettings = async (req, res) => {
  try {
    const {
      params: { pollId },
      query: { voterId },
    } = req;

    if (isNaN(Number(pollId))) {
      throw new BallotError({
        message: 'Missing parameters',
        id: 'GET_POLL_SETTINGS_BY_ID',
        statusCode: 400,
      });
    }
    const webPoll = await webPollLib.getByPollId(pollId);
    if (!webPoll) {
      throw new BallotError({
        message: 'Failed to get poll data',
        id: 'GET_POLL_SETTINGS',
        statusCode: 500,
      });
    }
    // if (webPoll.product === 'pollGroup' && !voterId) {
    //   throw new BallotError({
    //     message: 'Unauthorized',
    //     id: 'GET_POLL_SETTINGS',
    //     statusCode: 401
    //   });
    // }
    /**
     * @todo get stayTuned page for SMS only poll
     */
    const poll = await pollLib.getById(pollId);
    const keywords = await keywordLib.getByPollId(pollId);
    const data = pollLib.getViewModel({ poll, webPoll, keywords, viewType: 'static' });
    const userInfo = await userLib.getById(webPoll.userId);
    data.isFreeAccount = userLib.isFreeAccount(userInfo);
    const voteId = !voterId
      ? null
      : await voteLogsLib.insertVoteStartTimeStamp({
          voterId,
          pollId: +pollId,
          accountName: userInfo.accountName,
        });
    data.voteId = voteId;
    res.send(response.success(data));
  } catch (e) {
    await errorHandler(e);
    res.send(response.failure(e));
  }
};

export const updateStartTimeStamp = async (req, res) => {
  try {
    const voterId = req.user && req.user.voterId;

    const { voteId } = req.body;
    if (!voteId) {
      throw new BallotError({
        message: 'Missing parameters',
        id: 'UPDATE_TIME_STAMP',
        statusCode: 400,
      });
    }
    if (!voterId) {
      throw new BallotError({
        message: 'Unauthorized',
        id: 'UPDATE_TIME_STAMP',
        statusCode: 401,
      });
    }

    await voteLogsLib.updateVoteStartTimeStamp({
      voterId,
      voteId,
    });
    res.send(response.success({ voterId }));
  } catch (e) {
    await errorHandler(e);
    res.send(response.failure(e));
  }
};

export const getPollGroupSettings = async (req, res) => {
  try {
    const { pollGroupId } = req.params;

    const {
      pollIds,
      groupArticles,
      groupResults,
      label,
      brandingName,
      brandingImage,
      brandingLink,
      badgeImage,
      timingContext,
      userId,
      showCongrats,
      leaderboardEnabled,
      scoring,
      authenticationMethods,
    } = await pollGroupLib.getPollGroupById(pollGroupId);

    return res.send({
      pollIds,
      groupArticles,
      groupResults,
      label,
      brandingName,
      brandingImage,
      brandingLink,
      badgeImage,
      timingContext,
      userId,
      showCongrats,
      leaderboardEnabled,
      scoring,
      authenticationMethods,
    });
  } catch (e) {
    await errorHandler(e);
    console.error('Error:', e);
    return { error: e.message };
  }
};

export const getActivePollGroupSettings = async (event, res) => {
  try {
    const {
      pathParameters: { accountName },
    } = event;

    if (!accountName) {
      throw new BallotError({
        message: 'Missing Parameters',
        id: 'ACCOUNT_NAME',
        statusCode: 400,
      });
    }
    const { gamingPollGroups = [] } = await userLib.getByAccountName(accountName);
    res.send(
      response.success(
        await Promise.all(
          gamingPollGroups.map(async (id) => {
            const {
              pollIds,
              groupArticles,
              groupResults,
              label,
              brandingName,
              badgeImage,
              timingContext,
              showCongrats,
              authenticationMethods,
            } = await pollGroupLib.getPollGroupById(id);
            return {
              pollGroupId: id,
              pollIds,
              groupArticles,
              groupResults,
              label,
              brandingName,
              badgeImage,
              timingContext,
              showCongrats,
              authenticationMethods,
            };
          }),
        ),
      ),
    );
  } catch (e) {
    await errorHandler(e);
    res.send(response.failure(e));
  }
};

export const getPollSettingsByAccountName = async (event, res) => {
  try {
    const {
      query: { voterId },
    } = event;
    const accountName = getAccountName(event.params);
    const user = await userLib.getByAccountName(accountName);
    if (!user) {
      throw new BallotError({
        message: 'User not found',
        id: 'GET_POLL_SETTINGS_BY_ACCOUNT_NAME',
        statusCode: 404,
      });
    }
    const { pollId } = (await pollLib.getActivePollIdByUserId(+user.userId)) || { pollId: null };
    const webPoll = pollId
      ? await webPollLib.getByPollId(pollId)
      : await webPollLib.getLastActivePoll(+user.userId);
    if (webPoll.product === 'pollGroup') {
      throw new BallotError({
        message: 'Forbidden',
        id: 'GET_POLL_SETTINGS_BY_ACCOUNT_NAME',
        statusCode: 403,
      });
    }
    const poll = pollId ? await pollLib.getById(pollId) : {};
    const keywords = pollId ? await keywordLib.getByPollId(pollId) : [];
    const data = pollLib.getViewModel({ poll, webPoll, keywords, viewType: 'dynamic' });

    data.audienceQaEnabled = user.audienceQa;
    data.audienceQaLink = `${process.env.SERVER_LINK}/play/${accountName}/audienceQA`;
    data.isFreeAccount = userLib.isFreeAccount(user);
    if (voterId) {
      data.voteExists = ((await pollVotersLib.getVoteEntry({ voterId, pollId })) || []).length > 0;
    }
    const voteId = !voterId
      ? null
      : await voteLogsLib.insertVoteStartTimeStamp({
          voterId,
          pollId: +pollId,
          accountName: accountName,
        });
    data.voteId = voteId;
    res.send(response.success(data));
  } catch (e) {
    await errorHandler(e);
    res.send(response.failure(e));
  }
};

const attachUser = async (event) => {
  const accountName = getAccountName(event.params);
  const { pollGroupId } = event.query;
  let user = await userLib.getByAccountName(accountName);
  if (!user) {
    throw new BallotError({
      id: 'ATTACH_USER',
      message: 'User not found',
      statusCode: 404,
    });
  }
  user.gameLogo = '';

  event.data = {
    ...event.data,
    user,
  };

  if (pollGroupId) {
    const { isOptInEnabled, optInText, gameLogo } = await pollGroupLib.getPollGroupById(
      pollGroupId,
    );
    event.data.isOptInEnabled = isOptInEnabled;
    event.data.optInText = optInText;
    user.gameLogo = get(gameLogo, 'uri');
  } else {
    if (!user.gamify) {
      const { pollId } = (await pollLib.getActivePollIdByUserId(+user.userId)) || { pollId: null };
      const { isOptInEnabled, optInText } = pollId
        ? await pollLib.getById(pollId)
        : { isOptInEnabled: false, optInText: '' };
      event.data.isOptInEnabled = isOptInEnabled;
      event.data.optInText = optInText;
    }
  }
};

export const getUserGamingSettings = middlewareLib.chain(attachUser, (event, res) => {
  const {
    data: {
      user: { gamingPollGroups = [], gamify = false, gameLogo = '' },
      isOptInEnabled,
      optInText,
    },
  } = event;

  res.json(
    response.success({
      gamingPollGroups,
      gamify,
      gameLogo,
      isOptInEnabled,
      optInText,
    }),
  );
});

export const getPollFeatures = async (event, res) => {
  try {
    const { pollId } = event.path;
    if (!pollId || isNaN(Number(pollId))) {
      throw new BallotError({
        message: 'Missing parameters',
        id: 'GET_POLL_FEATURES',
        statusCode: 400,
      });
    }
    res.send(response.success(await featureLib.getByPollId(+pollId)));
  } catch (e) {
    await errorHandler(e);
    res.send(response.failure(e));
  }
};

export const getTrustedDomains = async (event, res) => {
  try {
    res.send(response.success(await trustedDomainLib.getAll()));
  } catch (e) {
    await errorHandler(e);
    res.send(response.failure(e));
  }
};

export const getStreamingPollByAccountName = async (event, res) => {
  try {
    const { accountName, duration } = event.pathParameters;
    const user = await userLib.getByAccountName(accountName);
    if (!user) {
      throw new BallotError({
        message: 'User not found',
        id: 'GET_STREAMING_POLL_BY_ACCOUNT_NAME',
        statusCode: 404,
      });
    }
    const streamingDuration = duration * 1000;
    res.send(
      response.success(
        await webPollLib.getStreamingPoll({
          userId: +user.userId,
          streamingDuration,
        }),
      ),
    );
  } catch (e) {
    res.send(response.failure(e));
  }
};

export const getUserVotingHistory = async (event, res) => {
  try {
    const { pollGroupId } = event.path;
    const { principalId: voterId } = event.requestContext.authorizer;

    const voterHistory = await voterPointsLib.getUserVotingHistory(voterId, pollGroupId);
    res.send(response.success(voterHistory));
  } catch (err) {
    console.error(err);
    res.send(response.failure(err));
  }
};

export const getLeaderBoardByPollGroup = async (event, res) => {
  try {
    console.log('Received event:', event);
    const { accountName, pollGroupId } = event.path;
    const limit = get(event, 'queryStringParameters.limit');
    const votersHistory = await voterPointsLib.getLeaderBoardByPollGroup(
      accountName,
      pollGroupId,
      limit,
    );
    res.send(response.success(votersHistory));
  } catch (err) {
    console.error(err);
    res.send(response.failure(err));
  }
};
