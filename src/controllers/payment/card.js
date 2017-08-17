import CardInfo from '../../models/payment_log';


const getInfo = (userId, clb) => {
  CardInfo.findOne({where: {userId}, order: [['id', 'DESC']]})
  .then ( (cardInfo) => {
    clb(cardInfo);
  }).catch(err => {
    clb(null);
    console.log('error while getting user card info', err);
  });
};

export default {getInfo};
