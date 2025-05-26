'use strict';
const ChatGuest = require('../src/models/chat_guest');
const config = require('../config/config.json');
const PubNub = require('pubnub');

const args = process.argv;
const environment =
  args.indexOf('--env') !== -1
    ? args[args.indexOf('--env') + 1]
    : 'development';
const { PUBNUB_PUBLISH_KEY, PUBNUB_SUBSCRIBE_KEY } = config[environment];
console.log(args, environment, PUBNUB_PUBLISH_KEY, PUBNUB_SUBSCRIBE_KEY);

const ADMIN_UUID = 'excitem';

const channelGroups = [
  // 'excitem',
  // 'ee1dee9e-e0ef-40ad-8c6f-25b1b4402c3a',
  // 'db6bd994-29cf-4e90-8390-1b69276ea763',
  // '57934413-a9dc-4684-87f0-dc4b4d674376',
  // '34df6b44-e640-4b84-a0a0-e14cf58c4507',
  // '89205128-fcd1-430f-b3c5-c04591294981',
  // 'eae8d22d-4d33-4cd5-9522-3721b5cc0143'
];

const init = (uuid) =>
  new PubNub({
    publishKey: PUBNUB_PUBLISH_KEY,
    subscribeKey: PUBNUB_SUBSCRIBE_KEY,
    uuid,
  });

const getUserPage = async ({ channelGroup, nextPage }) => {
  const pubnub = init(ADMIN_UUID);
  console.log(channelGroup, nextPage);
  try {
    return await pubnub.objects.getAllUUIDMetadata({
      include: {
        totalCount: true,
        customFields: true,
      },
      limit: 25,
      page: nextPage
        ? {
            next: nextPage,
          }
        : undefined,
      filter: `custom.channelGroup == '${channelGroup}'`,
    });
  } catch (e) {
    console.log(e);
    return {
      data: [],
      next: undefined,
    };
  }
};

const syncUsers = async (channelGroup) => {
  let nextPage = undefined;
  do {
    const { data: newUsers, next } = await getUserPage({
      channelGroup,
      nextPage,
    });
    if (!newUsers || !newUsers.length) {
      break;
    }
    console.log(newUsers.length);

    // Convert users to the format expected by Sequelize
    const chatGuests = newUsers.map(({ id, name, email, custom }) => ({
      userId: id,
      chatId: channelGroup,
      name,
      email,
      avatar: (custom || {}).avatar,
      sponsor: (custom || {}).sponsor,
    }));

    // Use bulkCreate with updateOnDuplicate to handle both inserts and updates
    await ChatGuest.bulkCreate(chatGuests, {
      updateOnDuplicate: ['name', 'email', 'avatar', 'sponsor'],
      fields: ['userId', 'chatId', 'name', 'email', 'avatar', 'sponsor'],
    });

    nextPage = next;
  } while (nextPage);
};

(async function () {
  for (const channelGroup of channelGroups) {
    console.log(channelGroup);
    await syncUsers(channelGroup);
  }
})();
