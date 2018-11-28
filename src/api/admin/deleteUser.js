import * as controller from '../../controllers/admin/deleteUser';

export const deleteUserInfo = async (req, res) => {
  const { userId } = req.params;
  const deleteOperations = [];




  try {

    return res.json({ message: 'ok' });
  } catch (err) {
    console.log('User data deletion failed', err);
    return res.status(400).json({ error: 'Error while deleting, check server logs' });
  }
};
