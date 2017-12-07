import UserGTM from '../../models/user_gtms';

export default function(req, res) {
  const userId = req.user.id;

  UserGTM.findAll({where: {userId},
    attributes: ['gtm'],
  })
  .then(gtms => {
    res.status(200).json(gtms);
  })
  .catch(err => {
    console.log('error', err);
    res.status(400).end();
  });
}

