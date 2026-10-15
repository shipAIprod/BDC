import { v4 as uuidv4 } from 'uuid';
import BallotError from '../errors/BallotError';
import { get as getUserInfo, update as updateUserInfo } from '../userInfo';
import { Op } from 'sequelize';
import PollGroup from '../../models/poll_group';
import Poll from '../../models/poll';
import PollSettings from '../../models/poll_settings';
import PollQuestion from '../../models/poll_question';

const setPollGroupProductOnPollIds = async (pollIds, transaction) => {
  if (!pollIds || !pollIds.length) return;
  await PollSettings.update(
    { product: 'pollGroup' },
    {
      where: { pollId: { [Op.in]: pollIds } },
      transaction,
    },
  );
};

/** Persist display order from pollIds array index (1-based). */
const applyPollGroupPositions = async (pollIds, transaction) => {
  if (!pollIds || !pollIds.length) return;

  await Promise.all(
    pollIds.map((pollId, index) => Poll.update(
      { position: index + 1 },
      {
        where: { id: pollId },
        transaction,
        silent: true,
      },
    )),
  );
};

// Helper function to transform poll group data
const transformPollGroup = (pollGroup, includeVoteCounts = false) => {
  if (!pollGroup) return null;

  const plainPollGroup = pollGroup.get({ plain: true });
  const polls = plainPollGroup.polls || [];
  const sortedPolls = polls.sort((a, b) => a.position - b.position);

  return {
    ...plainPollGroup,
    pollGroupId: plainPollGroup.id,
    polls: sortedPolls,
    pollIds: sortedPolls.map((poll) => poll.id) || [],
  };
};

export const create = async ({
  userId,
  badgeImage,
  label,
  brandingName,
  brandingImage,
  brandingLink,
  logo,
  pollIds,
  groupResults = false,
  groupArticles = false,
  timingContext,
  showCongrats,
  optInText = '',
  isOptInEnabled = false,
  engagementTemplateId = null,
  engagementTypeId = null,
  whitelistId,
  gameLogo,
  leaderboardEnabled = false,
  scoring = 'none',
  authenticationMethods,
}) => {
  try {
    const id = uuidv4();
    await PollGroup.sequelize.transaction(async (t) => {
      const pollGroup = await PollGroup.create(
        {
          id,
          userId,
          badgeImage,
          label,
          brandingName,
          brandingImage,
          brandingLink,
          logo,
          labelLowerCase: label.toLowerCase(),
          pollsWithCustomStyling: [],
          groupResults,
          groupArticles,
          timingContext,
          showCongrats,
          engagementTemplateId,
          engagementTypeId,
          isOptInEnabled,
          optInText,
          whitelistId,
          gameLogo,
          leaderboardEnabled,
          scoring,
          authenticationMethods,
          deleted: false,
          dateCreated: new Date().toISOString(),
          dateModified: new Date().toISOString(),
        },
        { transaction: t },
      );

      if (pollIds && pollIds.length > 0) {
        await Poll.update(
          { pollGroupId: pollGroup.id },
          {
            where: { id: { [Op.in]: pollIds } },
            transaction: t,
          },
        );
        await setPollGroupProductOnPollIds(pollIds, t);
        await applyPollGroupPositions(pollIds, t);
      }

      return pollGroup;
    });
    return id;
  } catch (err) {
    throw new BallotError({
      id: 'CREATE_POLL_GROUP',
      message: err,
      statusCode: 500,
    });
  }
};

// @todo: how to make this more scalable?
export const getAll = async ({ userId, pageNumber = 1, limit = 15, includeVoteCounts = false }) => {
  try {
    const offset = (pageNumber - 1) * limit;
    const pollGroups = await PollGroup.findAll({
      where: {
        userId: +userId,
        deleted: false,
      },
      include: [
        {
          model: Poll,
          attributes: ['id', 'position', 'label', 'type', 'isActive'],
          where: {
            isDeleted: false,
          },
          order: [['isActive', 'DESC'], ['position', 'ASC']],
          required: false,
          separate: true,
          include: [
            {
              model: PollQuestion,
              attributes: ['id', 'question'],
            },
          ],
        },
      ],
      order: [['dateCreated', 'DESC']],
      offset,
      limit,
    });

    return pollGroups.map((pollGroup) => transformPollGroup(pollGroup, includeVoteCounts));
  } catch (err) {
    throw new BallotError({
      id: 'GET_ALL_POLL_GROUPS',
      message: err,
      statusCode: 500,
    });
  }
};

export const getOne = async (pollGroupId) => {
  try {
    const pollGroup = await PollGroup.findByPk(pollGroupId, {
      include: [
        {
          model: Poll,
          attributes: ['id', 'position'],
          required: false,
          order: [['position', 'ASC']],
        },
      ],
    });
    return transformPollGroup(pollGroup);
  } catch (err) {
    throw new BallotError({
      id: 'GET_ONE_POLL_GROUP',
      message: err,
      statusCode: 500,
    });
  }
};

export const findByLabel = async ({ userId, label }) => {
  try {
    const pollGroups = await PollGroup.findAll({
      where: {
        userId,
        labelLowerCase: {
          [Op.like]: `%${label.toLowerCase()}%`,
        },
        deleted: false,
      },
      include: [
        {
          model: Poll,
          attributes: ['id', 'position'],
          required: false,
          order: [['position', 'ASC']],
        },
      ],
    });

    return pollGroups.map(transformPollGroup);
  } catch (err) {
    throw new BallotError({
      id: 'FIND_BY_LABEL',
      message: err,
      statusCode: 500,
    });
  }
};

export const getOneByUserId = async ({ userId, pollGroupId }) => {
  try {
    const pollGroup = await PollGroup.findOne({
      where: {
        userId: +userId,
        id: pollGroupId,
        deleted: false,
      },
      include: [
        {
          model: Poll,
          attributes: ['id', 'position'],
          required: false,
          where: { isDeleted: false },
          order: [['position', 'ASC']],
        },
      ],
    });

    return transformPollGroup(pollGroup);
  } catch (err) {
    throw new BallotError({
      id: 'GET_ONE_POLL_GROUP',
      message: err,
      statusCode: 500,
    });
  }
};

export const update = async ({ pollGroupId, pollIds, ...settings }) => {
  try {
    await PollGroup.sequelize.transaction(async (t) => {
      // Update the poll group basic info
      const [affectedCount] = await PollGroup.update(
        {
          ...settings,
          ...(settings.label && {
            labelLowerCase: settings.label.toLowerCase(),
          }),
          dateModified: new Date(),
        },
        {
          where: { id: pollGroupId },
          transaction: t,
        },
      );

      // Handle pollIds relationship if provided
      if (pollIds !== undefined) {
        // Get current polls associated with this poll group
        const currentPolls = await Poll.findAll({
          where: { pollGroupId },
          attributes: ['id'],
          transaction: t,
        });
        const currentPollIds = currentPolls.map((poll) => poll.id);

        // Remove pollGroupId from polls that are no longer in pollIds
        const pollsToRemove = currentPollIds.filter((id) => !pollIds.includes(id));
        if (pollsToRemove.length > 0) {
          await Poll.update(
            { pollGroupId: null },
            {
              where: { id: { [Op.in]: pollsToRemove } },
              transaction: t,
            },
          );
        }

        // Add pollGroupId to new polls
        const pollsToAdd = pollIds.filter((id) => !currentPollIds.includes(id));
        if (pollsToAdd.length > 0) {
          await Poll.update(
            { pollGroupId },
            {
              where: { id: { [Op.in]: pollsToAdd } },
              transaction: t,
            },
          );
        }

        await setPollGroupProductOnPollIds(pollIds, t);
        await applyPollGroupPositions(pollIds, t);
      }

      // Fetch the updated poll group with its polls
      const updatedPollGroup = await PollGroup.findByPk(pollGroupId, {
        include: [
          {
            model: Poll,
            attributes: ['id'],
            required: false,
          },
        ],
        transaction: t,
      });

      return transformPollGroup(updatedPollGroup);
    });
  } catch (err) {
    throw new BallotError({
      id: 'UPDATE_POLL_GROUP',
      message: err,
      statusCode: 500,
    });
  }
};

export const remove = async ({ userId, pollGroupId }) => {
  try {
    const userInfo = await getUserInfo(userId);
    const gamingPollGroups = (userInfo && userInfo.gamingPollGroups) || [];

    if (gamingPollGroups.includes(pollGroupId)) {
      await updateUserInfo({
        userId,
        gamingPollGroups: gamingPollGroups.filter((aPollGroupId) => aPollGroupId !== pollGroupId),
      });
    }

    const [affectedCount] = await PollGroup.update(
      { deleted: true },
      { where: { id: pollGroupId } },
    );
  } catch (err) {
    throw new BallotError({
      id: 'REMOVE_POLL_GROUP',
      message: err,
      statusCode: 500,
    });
  }
};
