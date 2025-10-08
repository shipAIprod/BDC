import Keywords from '../../../models/keywords';

const getKeywordsInfo = async (pollId) => {
  if (!pollId || isNaN(Number(pollId))) {
    return null;
  }
  try {
    const keywords = await Keywords.findAll({
      where: {
        pollId: pollId,
      },
    });
    return keywords.map((keyword) => keyword.get({ plain: true })) || null;
  } catch (error) {
    return null;
  }
};

export default getKeywordsInfo;
