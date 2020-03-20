import Group from '../../models/group';

const getGroupByName = (name) =>
  Group.findOne({
    where: {
      name
    }
  });

export default {
  getGroupByName
};
