import CardInfo from '../../models/payment_log';


const getInfo = (userId, clb) => {
  CardInfo.findOne({where: {userId}})
  .then ( (cardInfo) => {
    clb({cardInfo});
  }).catch(err => {
    console.log('error while getting user card info', err);
  });
};

export default {getInfo};
