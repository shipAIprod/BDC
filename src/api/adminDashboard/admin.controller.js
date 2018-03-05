import User from '../users/user.model';
import Group from '../../models/group';
import Plan from '../../models/plan';
// import UserSettings from '../../models/user_settings';
// import UserTemplate from '../../models/user_template';

export const getSearchPage = (req, res) => {
  res.render('admin-dashboard/userSearch', {
    basePath: process.env.API_ROOT
  });
};

export const getUserByEmail = (req, res) => {
  if (!req.params.email) {
    res.status(404).json({ error: 'User not found', code: 'EMPTY_EMAIL' });
    return;
  }
  User.findOne({
    where: {
      email: req.params.email
    },
      include: [
        Plan,
        Group
        // UserSettings,
        // UserTemplate;
      ]
    })
    .then((user) => {
      if (!user) {
        res.status(404).json({ error: 'User not found', code: 'NO_USER' });
        return;
      }
      res.send({
        user: user
      })
  });
};
// 
// export const getControlsPage = (req, res) => {
//   res.render('admin-dashboard/userControls');
// };
