import Keywords from '../../../models/keywords';

const getKeywordForUser = (userId) =>
  Keywords.findAll({
    where: {
      userId: +userId,
    },
    raw: true,
  });

export default async (req, res, next) => {
  try {
    const { userId } = req.params;
    const keywords = await getKeywordForUser(userId);
    const letter = keywords.length > 0 ? keywords[0].keyword.slice(0, -1) : '';
    res.json({ userId, letter });
  } catch (error) {
    error.status = 400;
    next(error);
  }
};
