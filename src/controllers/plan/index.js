import Plan from '../../models/plan';

let getPlanById = (planId, successClb, errorClb) => {
  Plan.findOne({where: {id: planId}})
    .then(plan => {
      if(plan) {
        successClb(plan);
      } else {
        errorClb();
      }
    })
    .catch(err => {
      console.log('error when getting plan by id', planId, err);
      errorClb(err );
    })
};

let getPlans = (successClb, errorClb) => {
  Plan.findAll()
    .then(planList => {
      if (planList) {
        successClb(planList);
      } else {
        errorClb();
      }
    }).catch(err => {
    console.log(err);
    errorClb(err);
  });
};

export default {
  getPlanById,
  getPlans
}
