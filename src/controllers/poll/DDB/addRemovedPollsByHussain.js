import connection from '../../../modules/DDBConnection';
import insertDataIntoDDB from './insertPollIntoDDB';
import Poll from '../../../models/poll';
import PollQuestion from '../../../models/poll_question';
import PollOption from '../../../models/poll_option';
import PollSettings from '../../../models/poll_settings';
import removePollFromDDB from './removePoll';


/**
 * Insert analytics data into DDB, if the poll already exist in the db it will be reseted
 * @param poll
 * @param callback
 */
export default (req, res) => {
  scanForPolls();
  res.send({});
};

function scanForPolls (ExclusiveStartKey) {
  let params = {
    TableName: 'active-poll-ids'
  };
  if (ExclusiveStartKey) {
    params.ExclusiveStartKey = ExclusiveStartKey;
  }
  console.log('scanForPolls params', params);
  connection.scan(params, function(err, data) {
    if (err) {
      console.log('err', err);
      return;
    } else if (data.LastEvaluatedKey) {
      scanForPolls(data.LastEvaluatedKey);
    }
    console.log(data.Items.length);
    insertPollToPollTable(data.Items);
  });
}

function insertPollToPollTable(items) {

  if (items && items.length) {
    let item;
    for(let index in items) {
      item = items[index];

      (function(item) {
        Poll.findOne({where: {id: item.pollId}, include: [
          {model: PollQuestion, include: PollOption}, PollSettings
        ]})
          .then(poll => {
            if (poll && !poll.isDeleted) {
              insertDataIntoDDB({
                poll: currentPoll,
                userId: poll.userId,
                makePollActive: !!poll.isActive,
                isNew: false
              }, (err) => {
                if(err) {
                  console.log('error when inserting into ddb', err);
                } else {
                  console.log('in the success callback for poll ', poll.id);
                }
              });
            } else {
              removePollFromDDB({
                pollId: item.pollId,
                isDeletion: false,
                userId: null
              }, (err) => {
                if(err) {
                  console.log('Failed to removePollFromDDB');
                  return;
                }
                console.log('removed the poll from pollId', item.pollId);
              });
            }
            console.log('no poll wsa found with the id', item.pollId);

          }).catch(err => {
          console.error('Error when gett:', err);
        });
      }
      )(item);
    }
  }
}

function removeFromActivePollIds (pollId) {

}
