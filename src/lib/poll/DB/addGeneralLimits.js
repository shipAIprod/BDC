import Poll from '../../../models/poll';
import database from '../../../lib/database';

/**
 * Insert analytics data into MySQL, if the poll already exist in the db it will be reseted
 * @param poll
 * @param callback
 */

// @todo: move this to api
export default (req, res) => {
  res.send({});
  scanForPolls();
};

async function scanForPolls(offset = 0) {
  try {
    const limit = 100; // Process polls in batches of 100
    const polls = await Poll.findAll({
      limit,
      offset,
      raw: true,
    });

    if (polls.length > 0) {
      await addGeneralLimits(polls);
      // If we got a full batch, there might be more
      if (polls.length === limit) {
        await scanForPolls(offset + limit);
      }
    }
  } catch (err) {
    console.log('Error scanning polls:', err);
  }
}

async function addGeneralLimits(items) {
  if (items && items.length) {
    const transaction = await database.transaction();

    try {
      for (const item of items) {
        if (!item.generalLimit) {
          // Update the poll
          await Poll.update(
            { generalLimit: -1 },
            {
              where: { id: item.id },
              transaction,
            }
          );

          // Fetch the updated record to match DynamoDB's ReturnValues: "ALL_NEW" behavior
          const updatedPoll = await Poll.findByPk(item.id, {
            transaction,
            raw: true,
          });

          console.log('Updated poll:', updatedPoll);
        }
      }

      await transaction.commit();
    } catch (err) {
      await transaction.rollback();
      console.log('Error updating polls:', err);
    }
  }
}
