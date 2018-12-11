import controller from '../../controllers/admin/deleteUser';

export const deleteUserInfo = async (req, res) => {
  const { userId } = req.params;
  res.status(200).end();
  await controller.deleteUserContent(userId);
};
