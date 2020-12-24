import PlanController from '../../controllers/plan/index';
import PlanCharacteristics from '../../controllers/plan/characteristics';

// If we have this Stripe plan linked to one of our plans, break the link
const processInActiveStripePlan = async (externalId) => {
  let plan = await PlanController.getPlanByExternalId(externalId);
  if(plan) {
    console.log('Unlinking plan');
    await PlanController.unlinkPlan(externalId);
  }
};

const getTierName = async (tier) => {
  const planTiers = {
    Free: 'Free',
    Basic: 'Basic',
    Premium: 'Premium',
    Pro: 'Pro',
    Conference: 'Conference',
    Presentation: 'Presentation',
    ConferencePlus: 'Conference Plus',
    Web: 'Web Only',
    noPlan: 'noPlan',
    enterprise: 'enterprise'
  }
  return planTiers[tier] || null;
};

// We either link to this Stripe plan, or create it
const processActiveStripePlan = async ({ planName, planLength, externalId, price, recurringPrice, responses, participants, webOnly }) => {
  const [tier, location, userStatus] = planName.split('.');
  const tierName = getTierName(tier);
  if (!tierName) return;
  const Tier = await PlanCharacteristics.tier(tierName);
  const Location = await PlanCharacteristics.location(location);
  const UserStatus = await PlanCharacteristics.userStatus(userStatus);
  const Length = await PlanCharacteristics.length(planLength);
  if (!Tier ||
     !Location ||
     !UserStatus ||
     !Length) {
    return;
  }
  const characteristics = {
    tierId: Tier.id,
    locationId: Location.id,
    userStatusId: UserStatus.id,
    lengthId: Length.id,
    webOnly
  };
  const plan = await PlanController.getPlanByCharacteristics(characteristics);
  if (plan) {
    console.log('Updating plan');
    await PlanController.updatePlan({
      planId: plan.id,
      externalId,
      price,
      recurringPrice: recurringPrice / (Length.name === 'year' ? 12 : 1),
      responses: responses / (Length.name === 'year' ? 12 : 1),
      participants,
      webOnly
    });
  } else {
    console.log('Creating new plan');
    await PlanController.setupNewPlan(Object.assign(
      characteristics, {
      externalId,
      price,
      recurringPrice: recurringPrice / (Length.name === 'year' ? 12 : 1),
      responses: responses / (Length.name === 'year' ? 12 : 1),
      participants,
      webOnly
    }));
  }
};

/*
  Here, we make sure our plans are in sync with Stripe
*/
const handle = async (event) => {
  const { type } = event;
  const {
    id: externalId,
  } = event.data.object;
  switch(type) {
    case 'plan.created':
    // ignore
    break;
    case 'plan.deleted':
      await processInActiveStripePlan(externalId);
    break;
    case 'plan.updated':
      const {
        amount,
        metadata: {
          show: showPlan,
          oneTime: price,
          responses,
          participants,
          webOnly
        },
        nickname: planName,
        interval: planLength
      } = event.data.object;

      await processInActiveStripePlan(externalId);
      (+showPlan === 1) && await processActiveStripePlan({
        planName,
        planLength,
        externalId,
        recurringPrice: Math.round(amount / 100),
        price,
        responses,
        participants,
        webOnly
      });
    break;
  }
};

export default {
  handle
};