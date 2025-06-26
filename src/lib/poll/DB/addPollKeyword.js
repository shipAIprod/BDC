import Keywords from '../../../models/keywords';

export default async (req, res, next) => {
  try {
    const { keyword, pollId, optionId, optionText, userId } = req.body;

    const createdKeyword = await Keywords.create({
      keyword,
      pollId,
      optionId,
      optionText,
      userId,
    });

    // Convert Sequelize instance to plain object to match original response format
    const response = createdKeyword.get({ plain: true });
    res.json(response);
  } catch (error) {
    next(error);
  }
};
