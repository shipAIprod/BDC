import connection from '../../../modules/DDBConnection';

export default async function(pollId, web = false) {
  if (!pollId || isNaN(Number(pollId))) {
    return false;
  }

  return await connection.get({
    Key: {
      pollId: +pollId,
    },
    TableName: web === true ? 'web-poll' : 'poll'
  }).promise();
}
