import BallotError from '../../../lib/errors/BallotError';
import ActiveTwitterPoll from '../../../models/active_twitter_poll';
import database from '../../../lib/database';

async function getDeleteRequestData(data) {
  const options = [];
  for (let index in data) {
    if (!data[index].hashtag) continue;
    options.push({
      hashtag: data[index].hashtag,
      optionId: +data[index].optionId,
    });
  }
  return options;
}

function getAddRequestData(poll, data) {
  const options = [];
  for (let index in data) {
    if (!data[index].TWHashtag) continue;
    options.push({
      hashtag: data[index].TWHashtag,
      optionId: +data[index].id,
      pollId: +poll.id,
    });
  }
  return options;
}

const executePut = async (options) => {
  if (!options.length) {
    return;
  }

  // Use transaction for batch operations
  const transaction = await database.transaction();
  try {
    // Split into chunks of 25 for better performance
    for (let i = 0; i < options.length; i += 25) {
      const chunk = options.slice(i, i + 25);
      await ActiveTwitterPoll.bulkCreate(chunk, { transaction });
    }
    await transaction.commit();
  } catch (err) {
    await transaction.rollback();
    throw err;
  }
};

const removeHelper = async (data) => {
  const options = await getDeleteRequestData(data);
  if (!options.length) return;

  const transaction = await database.transaction();
  try {
    for (const option of options) {
      await ActiveTwitterPoll.destroy({
        where: {
          hashtag: option.hashtag,
          optionId: option.optionId,
        },
        transaction,
      });
    }
    await transaction.commit();
  } catch (err) {
    await transaction.rollback();
    throw err;
  }
};

const remove = async (pollId) => {
  try {
    const data = await ActiveTwitterPoll.findAll({
      where: {
        pollId: +pollId,
      },
    });

    if (!data || !data.length) return null;

    return await removeHelper(data);
  } catch (err) {
    throw new BallotError({ id: 'REMOVE_FROM_TWITTER_TABLE', message: err });
  }
};

const add = async (poll) => {
  const options = getAddRequestData(poll, poll.poll_questions[0].poll_options);
  return executePut(options);
};

/**
 * Add twitter hashtags to active-twitter-polls table on poll activation, if twitter is enabled
 * Remove all items related to the poll from active-twitter-polls on any edit
 * when poll is active and re-add new options/hashtags
 * Do not insert or edit active-twitter-polls if poll is not active
 *
 * @param poll    poll Object
 * @param makePollActive    true if need to activate the poll
 */
const update = async (poll, makePollActive) => {
  if (makePollActive) {
    if (!!poll.poll_setting.twitterEnabled) {
      return add(poll);
    }
    return remove(poll.id);
  }

  if (!poll.isActive) return null;
  return remove(poll.id);
};

export default {
  add,
  remove,
  update,
};
