import groupLib from '../groups';
import userLib from '../users';

const accessGroups = {
  owner: ({ user, resource }) => user.id === (resource.ownerUserId || resource.userId),
  admin: ({ user }) => user.isAdmin
};

const checkAccess = ({
  user,
  resource,
  groups
}) =>
  groups.find((group) => {
    if (accessGroups[group]) {
      return accessGroups[group]({ user, resource });
    }
    return false;
  });

module.exports = {
  checkAccess
};
