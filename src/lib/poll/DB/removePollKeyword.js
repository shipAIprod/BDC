import Keywords from '../../../models/keywords';
import database from '../../../lib/database';

const getKeywords = async (pollId) => {
  return await Keywords.findAll({
    where: {
      pollId: +pollId,
    },
  });
};

export default async (req, res, next) => {
  try {
    const pollId = +req.query.pollId;
    const keywords = await getKeywords(pollId);

    if (!keywords.length) return res.json({ pollId });

    // Use transaction to ensure atomicity
    await database.transaction(async (t) => {
      await Keywords.destroy({
        where: {
          pollId: +pollId,
        },
        transaction: t,
      });
    });

    res.json({ pollId });
  } catch (error) {
    error.status = 400;
    next(error);
  }
};
