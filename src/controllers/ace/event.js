import sequelize from '../../lib/database.js';
import getPolls from '../../controllers/poll/getPoll';
import clients from '../../api/event/clients';
import * as UserController from '../../api/users/users.controller';
import { reserveAccount, resetAccountVotes, activatePoll, stopPoll } from './actions';

const resourceType = '/ACEPoll';

const getAccount = async () => {
  let transaction;
  try {
    const rooms = await clients.getRooms('/ACEPoll');
    transaction = await sequelize.transaction({ autocommit: false });
    const accountName = await reserveAccount(rooms, transaction);
    await transaction.commit();
    return accountName;
  } catch (error) {
    if (transaction) await transaction.rollback();
    throw new Error('Failed to reserve an account');
  }
};

const getRoom = async (socket) => {
  try {
    const rooms = await clients.getRooms(resourceType, socket.rooms);
    return rooms[0];
  } catch (error) {
    return null;
  }
};

const subscriptionSetup = (socket) => {
  socket.on('reserveAccount', async () => {
    try {
      const accountName = await getAccount();
      await socket.join(accountName);
      await resetAccountVotes(accountName, resourceType);
      clients.broadcast('/ACEPoll', accountName, 'roomName', accountName);
    } catch (error) {
      socket.emit('noAccountAvailable');
    }
  });

  socket.on('deregister', async () => {
    try {
      const room = await getRoom(socket);
      await socket.leave(room);
    } catch (error) {
      console.log('Failed to leave the room', error);
    }
  });

  socket.on('getPoll', async (message) => {
    const room = await getRoom(socket);
    if (!room) return;
    UserController.getUserByAccountName(room, async (error, user) => {
      try {
        if (error || !user) throw new Error('Count not find the account');
        const poll = await getPolls.getPollByPollQuestionAndUserId(message, user.id);
        if (!poll || !poll.id) throw new Error('Could not find the poll');
        await activatePoll(room, resourceType, poll.id);
        clients.broadcast(resourceType, room, 'newActive',  { pollId: poll.id });
      } catch (error) {
        clients.broadcast(resourceType, room, 'newActive',  {});
      }
    });
  });

  socket.on('stopPoll', async (pollId) => {
    const room = await getRoom(socket);
    if (!room) return;
    UserController.getUserByAccountName(room, async (error, user) => {
      try {
        if (error || !user) throw new Error('Could not find the account');
        if (isNaN(Number(pollId))) throw new Error('Incorrect pollId');
        await stopPoll(room, resourceType, pollId);
        clients.broadcast(resourceType, room, 'stopped',  { pollId });
      } catch (error) {
        clients.broadcast(resourceType, room, 'stopped', {});
      }
    });
  });
};

export default {
  reserveAccount,
  subscriptionSetup
}