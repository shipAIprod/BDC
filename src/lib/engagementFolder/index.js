import { v4 as uuidv4 } from 'uuid';
import { Op } from 'sequelize';
import BallotError from '../errors/BallotError';
import EngagementFolder from '../../models/engagement_folder';
import Poll from '../../models/poll';
import PollGroup from '../../models/poll_group';
import { deleteFolderEngagements } from './deleteEngagements';

const transformFolder = (folder, engagementCount = 0) => {
  if (!folder) return null;
  const plain = folder.get ? folder.get({ plain: true }) : folder;
  return {
    ...plain,
    folderId: plain.id,
    engagementCount,
  };
};

const countEngagementsInFolder = async (folderId) => {
  const [pollCount, pollGroupCount] = await Promise.all([
    Poll.count({
      where: {
        folderId,
        isDeleted: false,
      },
    }),
    PollGroup.count({
      where: {
        folderId,
        deleted: false,
      },
    }),
  ]);
  return pollCount + pollGroupCount;
};

const assignEngagements = async ({ folderId, userId, engagements = [], transaction }) => {
  if (!engagements.length) return;

  const pollIds = [];
  const pollGroupIds = [];

  engagements.forEach(({ type, id }) => {
    if (type === 'poll') {
      pollIds.push(+id);
    } else if (type === 'pollgroup') {
      pollGroupIds.push(id);
    }
  });

  if (pollIds.length) {
    await Poll.update(
      { folderId },
      {
        where: {
          id: { [Op.in]: pollIds },
          userId: +userId,
          isDeleted: false,
        },
        transaction,
      },
    );
  }

  if (pollGroupIds.length) {
    await PollGroup.update(
      { folderId },
      {
        where: {
          id: { [Op.in]: pollGroupIds },
          userId: +userId,
          deleted: false,
        },
        transaction,
      },
    );
  }
};

export const create = async ({
  userId,
  label,
  imageUrl = null,
  engagements = [],
}) => {
  try {
    const id = uuidv4();
    const now = new Date().toISOString();

    await EngagementFolder.sequelize.transaction(async (transaction) => {
      await EngagementFolder.create(
        {
          id,
          userId: +userId,
          label,
          labelLowerCase: label.toLowerCase(),
          imageUrl,
          position: 1,
          deleted: false,
          dateCreated: now,
          dateModified: now,
        },
        { transaction },
      );

      await assignEngagements({
        folderId: id,
        userId,
        engagements,
        transaction,
      });
    });

    const engagementCount = await countEngagementsInFolder(id);
    const folder = await EngagementFolder.findByPk(id);
    return transformFolder(folder, engagementCount);
  } catch (err) {
    throw new BallotError({
      id: 'CREATE_ENGAGEMENT_FOLDER',
      message: err,
      statusCode: 500,
    });
  }
};

export const getAll = async ({
  userId,
  pageNumber = 1,
  limit = 50,
  order = 'des',
  search = '',
}) => {
  try {
    const where = {
      userId: +userId,
      deleted: false,
    };

    if (search) {
      where.labelLowerCase = {
        [Op.like]: `%${search.toLowerCase()}%`,
      };
    }

    const folders = await EngagementFolder.findAll({
      where,
      order: [[
        'dateModified',
        order === 'asc' ? 'ASC' : 'DESC',
      ]],
      offset: (pageNumber - 1) * limit,
      limit: +limit,
    });

    const results = await Promise.all(
      folders.map(async (folder) => {
        const engagementCount = await countEngagementsInFolder(folder.id);
        return transformFolder(folder, engagementCount);
      }),
    );

    const itemTotal = await EngagementFolder.count({ where });

    return { itemTotal, data: results };
  } catch (err) {
    throw new BallotError({
      id: 'GET_ALL_ENGAGEMENT_FOLDERS',
      message: err,
      statusCode: 500,
    });
  }
};

export const getOne = async ({ userId, folderId }) => {
  try {
    const folder = await EngagementFolder.findOne({
      where: {
        id: folderId,
        userId: +userId,
        deleted: false,
      },
    });

    if (!folder) return null;

    const [polls, pollGroups, engagementCount] = await Promise.all([
      Poll.findAll({
        where: {
          folderId,
          userId: +userId,
          isDeleted: false,
        },
        attributes: ['id', 'label'],
      }),
      PollGroup.findAll({
        where: {
          folderId,
          userId: +userId,
          deleted: false,
        },
        attributes: ['id', 'label'],
      }),
      countEngagementsInFolder(folderId),
    ]);

    const engagements = [
      ...polls.map((poll) => ({ type: 'poll', id: poll.id, label: poll.label })),
      ...pollGroups.map((group) => ({ type: 'pollgroup', id: group.id, label: group.label })),
    ];

    return {
      ...transformFolder(folder, engagementCount),
      engagements,
    };
  } catch (err) {
    throw new BallotError({
      id: 'GET_ONE_ENGAGEMENT_FOLDER',
      message: err,
      statusCode: 500,
    });
  }
};

export const update = async ({
  userId,
  folderId,
  label,
  imageUrl,
  engagements,
}) => {
  try {
    const folder = await EngagementFolder.findOne({
      where: {
        id: folderId,
        userId: +userId,
        deleted: false,
      },
    });

    if (!folder) {
      throw new BallotError({
        id: 'UPDATE_ENGAGEMENT_FOLDER',
        message: 'Folder not found',
        statusCode: 404,
      });
    }

    await EngagementFolder.sequelize.transaction(async (transaction) => {
      const updates = {
        dateModified: new Date().toISOString(),
      };

      if (label !== undefined) {
        updates.label = label;
        updates.labelLowerCase = label.toLowerCase();
      }

      if (imageUrl !== undefined) {
        updates.imageUrl = imageUrl;
      }

      await folder.update(updates, { transaction });

      if (engagements !== undefined) {
        await Poll.update(
          { folderId: null },
          {
            where: { folderId, userId: +userId },
            transaction,
          },
        );
        await PollGroup.update(
          { folderId: null },
          {
            where: { folderId, userId: +userId },
            transaction,
          },
        );

        await assignEngagements({
          folderId,
          userId,
          engagements,
          transaction,
        });
      }
    });

    return getOne({ userId, folderId });
  } catch (err) {
    if (err instanceof BallotError) throw err;
    throw new BallotError({
      id: 'UPDATE_ENGAGEMENT_FOLDER',
      message: err,
      statusCode: 500,
    });
  }
};

export const remove = async ({ userId, folderId, deleteEngagements = false }) => {
  try {
    const folder = await EngagementFolder.findOne({
      where: {
        id: folderId,
        userId: +userId,
        deleted: false,
      },
    });

    if (!folder) {
      throw new BallotError({
        id: 'DELETE_ENGAGEMENT_FOLDER',
        message: 'Folder not found',
        statusCode: 404,
      });
    }

    const [standalonePolls, pollGroups] = await Promise.all([
      Poll.findAll({
        where: {
          folderId,
          userId: +userId,
          isDeleted: false,
          pollGroupId: null,
        },
        attributes: ['id'],
      }),
      PollGroup.findAll({
        where: {
          folderId,
          userId: +userId,
          deleted: false,
        },
        attributes: ['id'],
      }),
    ]);

    const engagementCount = standalonePolls.length + pollGroups.length;

    if (deleteEngagements) {
      await deleteFolderEngagements({
        userId,
        folderId,
        standalonePolls,
        pollGroups,
      });
    } else {
      await EngagementFolder.sequelize.transaction(async (transaction) => {
        await folder.update({ deleted: true }, { transaction });

        await Poll.update(
          { folderId: null },
          {
            where: { folderId, userId: +userId },
            transaction,
          },
        );
        await PollGroup.update(
          { folderId: null },
          {
            where: { folderId, userId: +userId },
            transaction,
          },
        );
      });
    }

    return {
      success: true,
      mode: deleteEngagements ? 'folderAndEngagements' : 'folderOnly',
      engagementCount,
      label: folder.label,
    };
  } catch (err) {
    if (err instanceof BallotError) throw err;
    throw new BallotError({
      id: 'DELETE_ENGAGEMENT_FOLDER',
      message: err,
      statusCode: 500,
    });
  }
};

export const moveEngagement = async ({
  userId,
  type,
  id,
  folderId = null,
}) => {
  try {
    if (!['poll', 'pollgroup'].includes(type)) {
      throw new BallotError({
        id: 'MOVE_ENGAGEMENT',
        message: 'Invalid engagement type',
        statusCode: 400,
      });
    }

    let destinationFolder = null;
    if (folderId) {
      destinationFolder = await EngagementFolder.findOne({
        where: {
          id: folderId,
          userId: +userId,
          deleted: false,
        },
      });

      if (!destinationFolder) {
        throw new BallotError({
          id: 'MOVE_ENGAGEMENT',
          message: 'Folder not found',
          statusCode: 404,
        });
      }
    }

    let previousFolderId = null;
    let engagementLabel = '';

    if (type === 'poll') {
      const poll = await Poll.findOne({
        where: {
          id: +id,
          userId: +userId,
          isDeleted: false,
        },
      });

      if (!poll) {
        throw new BallotError({
          id: 'MOVE_ENGAGEMENT',
          message: 'Engagement not found',
          statusCode: 404,
        });
      }

      previousFolderId = poll.folderId || null;
      engagementLabel = poll.label || '';

      await poll.update({ folderId: folderId || null });
    } else {
      const pollGroup = await PollGroup.findOne({
        where: {
          id,
          userId: +userId,
          deleted: false,
        },
      });

      if (!pollGroup) {
        throw new BallotError({
          id: 'MOVE_ENGAGEMENT',
          message: 'Engagement not found',
          statusCode: 404,
        });
      }

      previousFolderId = pollGroup.folderId || null;
      engagementLabel = pollGroup.label || '';

      await pollGroup.update({ folderId: folderId || null });
    }

    let previousFolderLabel = null;
    if (previousFolderId) {
      const previousFolder = await EngagementFolder.findByPk(previousFolderId);
      previousFolderLabel = previousFolder ? previousFolder.label : null;
    }

    return {
      type,
      id,
      label: engagementLabel,
      previousFolderId,
      previousFolderLabel,
      folderId: folderId || null,
      folderLabel: destinationFolder ? destinationFolder.label : null,
    };
  } catch (err) {
    if (err instanceof BallotError) throw err;
    throw new BallotError({
      id: 'MOVE_ENGAGEMENT',
      message: err,
      statusCode: 500,
    });
  }
};
