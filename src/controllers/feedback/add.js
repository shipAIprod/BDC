import connection from '../../modules/DDBConnection';

export const question = ({ userId, feedbackId, accountIdType, author, authorName, message }) =>
  connection.put({
    Item: {
      feedbackId,
      accountId: userId,
      accountIdType,
      author,
      authorName,
      message,
      userId,
      pollId: -1,
      receivedTimeStamp: 'something',
      source: 'WEB',
      state: 'unread',
      type: 'audienceQa',
      voteCount: 0
    },
    TableName: 'feedback'
  }).promise();
