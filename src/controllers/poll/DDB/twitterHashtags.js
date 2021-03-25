import BallotError from '../../../lib/errors/BallotError';
import connection from '../../../modules/DDBConnection';

const batchWriteIntoDDB = (params) => connection.batchWrite(params).promise();

function getDeleteRequestData(data) {
  let options = [];
  for (let index in data) {
    if (!data[index].hashtag) continue;
    options.push({
      DeleteRequest: {
        Key: {
          hashtag: data[index].hashtag,
          optionId: +data[index].optionId
        }
      }
    });
  }
  return options;
}

function getAddRequestData(poll, data) {
  let options = [];
  for (let index in data) {
    if (!data[index].TWHashtag) continue;
    options.push({
      PutRequest: {
        Item: {
          hashtag: data[index].TWHashtag,
          optionId: +data[index].id,
          pollId: +poll.id,
        }
      }
    });
  }
  return options;
}

const executePut = async (options) => {
  if (!options.length) {
    return;
  }
  for (let i = 0; i < options.length; i += 25) {
    await batchWriteIntoDDB({
      RequestItems: {
        'active-twitter-polls': options.slice(i, i + 25)
      }
    });
  }
};

const removeHelper = (data) => {
  const options = getDeleteRequestData(data);
  return executePut(options);
};

const remove = async (pollId) => {
  try {
    const params = {
      TableName: 'active-twitter-polls',
      IndexName: 'pollId-index',
      KeyConditionExpression: 'pollId = :pollId',
      ExpressionAttributeValues: {
        ':pollId': +pollId,
      }
    };
    const data = await connection.query(params).promise();
    if (!data || !data.Items) return null;
  
    return await removeHelper(data.Items);
  } catch (err) {
    throw new BallotError({ id: 'REMOVE_FROM_TWITTER_TABLE', message: err });
  }
};

const add = (poll) => {
  const options = getAddRequestData(poll, poll.poll_questions[0].poll_options);
  return executePut(options);
};

/**
 * Add twitter hashtags to active-twitter-polls DDB table on poll activation, if twitter is enabled
 * Remove all items related to the poll from active-twitter-polls on any edit
 * when poll is active and re-add new options/hashtags
 * Do not insert or edit active-twitter-polls if poll is not active
 *
 * @param poll    poll Object
 * @param makePollActive    true if need to activate the poll
 */
const update = (poll, makePollActive) => {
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
  update
};
