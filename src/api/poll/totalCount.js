import Poll from '../../models/poll';

let getPollTotalCount = (req, res) => {
  Poll.count({where: {userId: req.user.id, isDeleted: false},
    order: [['id', 'DESC']],
  }).then(count => {
    res.status(200).json({count: count});
  });
};

export default getPollTotalCount;
