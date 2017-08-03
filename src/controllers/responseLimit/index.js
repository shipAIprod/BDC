import PlanLimits from '../../models/plan_limit';
import connection from '../../modules/DDBConnection';

let insertInitialPlanResponseLimit = (req, res, next) => {
  let planId = req.planId;
  PlanLimits.findOne({where: {planId}}).then(planLimit => {
    if (planLimit) {
      let params = {
        TableName: 'plan-response-limit',
        Item:{
          "userId": req.body.userId,
          "voteCount": 0,
          "limit": planLimit.value
        }
      };

      connection.put(params, (err, data) => {
        if (err || !data) {
          console.log("error in putting data into plan-response-limit table", err);
          res.status(400).json({ error: 'error in putting data into plan-response-limit table' });
        }
        next();
      });
    } else {
      res.status(400).json({error: 'error getting planLimit' });
    }
  });
};

let updateLimit = (req, res, next) => {

};

export default {
  insertInitialPlanResponseLimit,
}
