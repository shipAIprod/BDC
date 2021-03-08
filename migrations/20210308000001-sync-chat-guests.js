'use strict';
const ddb = require('../src/api/migrate/DDBConnection');
const config = require('../config/config.json');
const PubNub = require('pubnub');

const args = process.argv;
const environment = args.indexOf('--env') !== -1 ? args[args.indexOf('--env') + 1] : 'development';
const {
  PUBNUB_PUBLISH_KEY,
  PUBNUB_SUBSCRIBE_KEY
} = config[environment];

const ADMIN_UUID = 'excitem';

const channelGroups = ['excitem'];

const init = (uuid) => new PubNub({
  publishKey: PUBNUB_PUBLISH_KEY,
  subscribeKey: PUBNUB_SUBSCRIBE_KEY,
  uuid
});

const getUserPage = async ({ channelGroup, nextPage }) => {
  const pubnub = init(ADMIN_UUID);
  return await pubnub.objects.getAllUUIDMetadata({
    include: {
      totalCount: true,
      customFields: true
    },
    limit: 100,
    page: nextPage ? {
      next: nextPage
    } : undefined,
    filter: `custom.channelGroup == '${channelGroup}'`
  });
};

export const syncUsers = async (channelGroup) => {
  let nextPage = undefined;
  do {
    const {
      data: newUsers,
      next
    } = await getUserPage({ channelGroup, nextPage });
    if (!newUsers || !newUsers.length) {
      break;
    }
    await ddb.batchWrite({
      RequestItems: {
        'chat-guests': newUsers.map(({ id, name, email, custom }) => {
          return {
            PutRequest: {
              Item: {
                userId: id,
                chatId: channelGroup,
                name,
                email,
                avatar: (custom || {}).avatar,
                sponsor: (custom || {}).sponsor
              }
            }
          };
        })
      }
    }).promise();
    nextPage = next;
  } while (nextPage);
};

module.exports = {
  up: async (queryInterface, Sequelize) => {
    for (const channelGroup of channelGroups) {
      console.log(channelGroup);
      await syncUsers(channelGroup);
    }
  },
  down: (queryInterface, Sequelize) => { }
};
