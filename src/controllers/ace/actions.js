import axios from 'axios';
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
  axios.put(`${process.env.CDN_ORIGIN}${process.env.API_ROOT}api/v1/poll/activateS`, {
    roomName,
    resourceType,
    pollId
  });


export const resetAccountVotes = (roomName, resourceType) =>
  axios.put(`${process.env.CDN_ORIGIN}${process.env.API_ROOT}api/v1/poll/resetS`, {
    roomName,
    resourceType
  });

export const stopPoll = (roomName, resourceType, pollId) =>
  axios.put(`${process.env.CDN_ORIGIN}${process.env.API_ROOT}api/v1/poll/stopS`, {
    roomName,
    resourceType,
    pollId
  });