import database from '../../lib/database';
import BallotError from '../../lib/errors/BallotError';
import * as webPollLib from '../../lib/webPoll';
import User from '../../models/user';
import ActivePollId from '../../models/active_poll_id';
import WebPoll from '../../models/web_poll';

let submittedJobs = false;
const userUpdates = [];
const processLimit = {
  local: 10,
  staging: 40,
  preprod: 40,
  prod: 100,
};
let processerHandle;

async function processUpdates() {
  let i = 0;
  const transaction = await database.transaction();

  try {
    while (userUpdates.length && i++ < processLimit[process.env.NODE_ENV]) {
      const update = userUpdates.pop();
      const [affectedCount] = await User.update(update.values, {
        where: { id: update.userId },
        transaction,
      });

      if (affectedCount === 0) {
        console.error('Unable to update user', update.userId);
      }
    }

    await transaction.commit();
    console.log('Account remaining: Remaining', userUpdates.length);

    if (submittedJobs && !userUpdates.length) {
      clearInterval(processerHandle);
      console.log('Processed user updates');
    }
  } catch (err) {
    await transaction.rollback();
    console.error('Error processing updates:', err);
  }
}

export const addAccountNames = async () => {
  try {
    const users = await User.findAll();
    if (!users) {
      throw new Error('users not found');
    }

    processerHandle = setInterval(processUpdates, 250);
    users.forEach((user) => {
      const accountName = user.accountName;
      if (accountName) {
        userUpdates.push({
          userId: user.id,
          values: { accountName },
        });
      }
    });
    submittedJobs = true;
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'MIGRATION_ADD_ACCOUNT',
      statusCode: 500,
    });
  }
};

const getActivePollIds = async (offset = 0, limit = 100) => {
  try {
    const activePolls = await ActivePollId.findAll({
      offset,
      limit,
      include: [
        {
          model: User,
          attributes: ['id'],
        },
      ],
    });

    return {
      Items: activePolls,
      LastEvaluatedKey: activePolls.length === limit ? offset + limit : null,
    };
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'GET_ACTIVE_POLL_IDS',
      statusCode: 500,
    });
  }
};

const updateLastActiveTemplate = async (activePollIds) => {
  for (const activePoll of activePollIds) {
    const webPoll = await webPollLib.getByPollId(activePoll.pollId);
    const templateName = webPoll.templateName;

    if (templateName) {
      userUpdates.push({
        userId: activePoll.userId,
        values: {
          lastActiveTemplate: templateName,
          lastWebPollId: activePoll.pollId,
        },
      });
    }
  }
};

export const setLastActiveTemplate = async (offset = 0) => {
  try {
    const activePollIds = await getActivePollIds(offset);

    if (activePollIds.Items.length) {
      await updateLastActiveTemplate(activePollIds.Items);
    }

    if (activePollIds.LastEvaluatedKey) {
      await setLastActiveTemplate(activePollIds.LastEvaluatedKey);
    }

    if (!offset) {
      processerHandle = setInterval(processUpdates, 250);
      submittedJobs = true;
    }
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'MIGRATION_SET_LAST_ACTIVE_TEMPLATE',
      statusCode: 500,
    });
  }
};
