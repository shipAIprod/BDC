const checkGroupsForAdmin = (groups = []) =>
  groups.find((group) => group.isAdmin());

module.exports = {
  checkGroupsForAdmin
};
