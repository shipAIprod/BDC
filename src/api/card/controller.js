import Card from '../../controllers/payment/card';

let getCardInfo = (req, res) => {
  Card.getInfo(req.user.id, (cardInfo) => {
    res.send({cardInfo});
  });
};

export default {getCardInfo};
