const request = require('request-promise-native');
import getUser from '../user/get';

const groupName = 'Ace';

export const reserveAccount = async (rooms, transaction) => {
  try {
    const user = await getUser.byGroup(groupName, rooms, transaction);
    return user.accountName;
  } catch (error) {
    return null;
  }
};

export const activatePoll = (roomName, resourceType, pollId) =>
  request({
    method: 'PUT',
    uri: `${process.env.CDN_ORIGIN}${process.env.API_ROOT}api/v1/poll/activateS`,
    body: {
      roomName,
      resourceType,
      pollId
    },
    json: true
  });

export const resetAccountVotes = (roomName, resourceType) =>
  request({
    method: 'PUT',
    uri: `${process.env.CDN_ORIGIN}${process.env.API_ROOT}api/v1/poll/resetS`,
    body: {
      roomName,
      resourceType
    },
    json: true
  });

export const stopPoll = (roomName, resourceType, pollId) =>
  request({
    method: 'PUT',
    uri: `${process.env.CDN_ORIGIN}${process.env.API_ROOT}api/v1/poll/stopS`,
    body: {
      roomName,
      resourceType,
      pollId
    },
    json: true
  });