import PlanController from '../../controllers/plan/index';
import PlanCharacteristics from '../../controllers/plan/characteristics';
import StripePlan from '../../controllers/plan/stripe';

// If we have this Stripe plan linked to one of our plans, break the link
const processInActiveStripePlan = async (externalId) => {
  let plan = await PlanController.getPlanByExternalId(externalId);
  if(plan) {
    await PlanController.unlinkPlan(externalId);
  }
};

// We either link to this Stripe plan, or create it
const processActiveStripePlan = async ({ planName, planLength, externalId, price, recurringPrice }) => {
  const [tier, location, userStatus] = planName.split('.');
  const Tier = await PlanCharacteristics.tier(tier);
  const Location = await PlanCharacteristics.tier(location);
  const UserStatus = await PlanCharacteristics.tier(userStatus);
  const Length = await PlanCharacteristics.tier(planLength);
  if(!Tier ||
     !Location ||
     !UserStatus ||
     !Length) {
    return;
  }
  const characteristics = {
    tierId: Tier.id,
    locationId: Location.id,
    userStatusId: UserStatus.id,
    lengthId: Length.id
  };
  const plan = await PlanController.getPlanByCharacteristics(characteristics);
  if(plan) {
    await PlanController.updatePlan({
      planId: plan.id,
      externalId,
      price,
      recurringPrice,
      responses
    });
  } else {
    await PlanController.setupNewPlan(Object.assign(
      characteristics, {
      externalId,
      price,
      recurringPrice,
      responses
    }));
  }
};

/*
  Here, we make sure our plans are in sync with Stripe
*/
const handle = async (event) => {
  const { type } = event;
  switch(type) {
    case 'plan.created':
    // ignore
    break;
    case 'plan.deleted':
    // if an active plan for us, re-write to null
    break;
    case 'plan.updated':
      const {
        id: externalId,
        amount,
        name: planName,
        interval: planLength
      } = event.data.object;

      const planInfo = await StripePlan.get(externalId);
      if(!planInfo) {
        return;
      }
      const {
        metaData: {
          show: showPlan,
          oneTime: price,
          responses
        }
      } = planInfo;

      if(!showPlan) {
        await processInActiveStripePlan(externalId);
      } else {
        await processActiveStripePlan({
          planName,
          planLength,
          externalId,
          recurringPrice: Math.round(amount / 100),
          price,
          responses
        });
      }
    break;
  }
};

export default {
  handle
};