import controller from '../../controllers/admin/deleteUser';

export const deleteUserInfo = async (req, res, next) => {
  const { userId } = req.params;
  res.status(200).end();
  try {
    await controller.deleteUserContent(+userId);
  } catch (error) {
    error.status = 400;
    next(error);
  }
};
