import getUser from '../../controllers/user/get';
import getPolls from '../../controllers/poll/getPoll';
import getKeywordsInfo from "../poll/DDB/getKeywordsInfo";
import clients from "../../api/event/clients";

const groupName = 'ace';

const reserveAccount = async (rooms) => {
  try {
    const user = await getUser.byGroup(groupName, rooms);
    return user.id;
  } catch (error) {
    return null;
  }
};

const getRooms = (rooms) =>
  Object.keys(rooms).filter(key => !isNaN(parseInt(key))).map(key => parseInt(key));

const subscriptionSetup = (socket) => {
  socket.on('reserveAccount', async () => {
    const nameSpaceRooms = getRooms(socket.adapter.rooms);
    const userId = await reserveAccount(nameSpaceRooms);
    if (userId) {
      socket.join(userId);
      clients.broadcast('/ACEPoll', userId, 'roomName', userId);
    } else {
      const date = new Date();
      const timestamp = date.getTime();
      socket.emit('noAccountAvailable');
    }
  });

  socket.on('getPoll', async (message) => {
    try {
      const room = getRooms(socket.rooms)[0];
      const poll = await getPolls.getPollByPollQuestionAndUserId(message, room);
      if (!poll || !poll.id) return clients.broadcast('/ACEPoll', room, 'polls',  {});
      const keywordsInfo = await getKeywordsInfo(poll.id);
      if (!keywordsInfo) return clients.broadcast('/ACEPoll', room, 'polls', {});
      clients.broadcast('/ACEPoll', room, 'polls',  { pollId: poll.id, pollQuestion: message, options: keywordsInfo});
    } catch(error) {
      console.log('error', error);
    }
  })
};

export default {
  reserveAccount,
  subscriptionSetup
}
