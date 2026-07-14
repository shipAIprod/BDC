import Cache from '../../helpers/cache';
import BallotError from '../errors/BallotError';
import * as pollLib from '../poll';
import * as pollGroupLib from '../pollGroup';
import * as userInfoLib from '../userInfo';
import EngagementFolder from '../../models/engagement_folder';
import Poll from '../../models/poll';
import PollGroup from '../../models/poll_group';

const deletePollPermanently = async ({ pollId, userId }) => {
  let poll = null;
  try {
    poll = await pollLib.get.byIdAndUserId(pollId, userId);
  } catch (err) {
    return;
  }

  if (!poll) return;

  if (poll.phoneNumber) {
    try {
      await Cache.invalidatePollByPhoneCache(poll.phoneNumber);
    } catch (err) {
      // Non-fatal cache cleanup
    }
  }

  await pollLib.update.updateByKeyValues(
    pollId,
    userId,
    ['isDeleted', 'isActive', 'folderId'],
    [true, false, null],
  );

  await pollLib.remove.removePollDDB({
    pollId,
    isDeletion: true,
    userId,
  });

  await pollLib.update.positionsOnPollDeletion(pollId, userId);
};

export const deleteFolderEngagements = async ({
  userId,
  folderId,
  standalonePolls,
  pollGroups,
}) => {
  try {
    for (const poll of standalonePolls) {
      await deletePollPermanently({ pollId: poll.id, userId });
    }

    for (const group of pollGroups) {
      const pollGroup = await pollGroupLib.getOneByUserId({
        userId,
        pollGroupId: group.id,
      });

      if (!pollGroup) continue;

      await pollGroupLib.remove({
        userId,
        pollGroupId: group.id,
      });

      for (const pollId of pollGroup.pollIds || []) {
        await deletePollPermanently({ pollId, userId });
      }

      try {
        const info = await userInfoLib.get(userId);
        const numPollGroups = Math.max(0, ((info && info.numPollGroups) || 1) - 1);
        await userInfoLib.update({
          userId,
          numPollGroups,
        });
      } catch (err) {
        // Non-fatal count update
      }
    }

    await EngagementFolder.update(
      { deleted: true },
      {
        where: {
          id: folderId,
          userId: +userId,
        },
      },
    );

    await Promise.all([
      Poll.update(
        { folderId: null },
        { where: { folderId, userId: +userId } },
      ),
      PollGroup.update(
        { folderId: null },
        { where: { folderId, userId: +userId } },
      ),
    ]);
  } catch (err) {
    if (err instanceof BallotError) throw err;
    throw new BallotError({
      id: 'DELETE_FOLDER_ENGAGEMENTS',
      message: err,
      statusCode: 500,
    });
  }
};

export default deleteFolderEngagements;
