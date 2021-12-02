import * as planLib from '../../lib/plans';
import PlanCharacteristics from './characteristics';

// If we have this Stripe plan linked to one of our plans, break the link
const processInActiveStripePlan = async (externalId) => {
  let plan = await planLib.getPlanByExternalId(externalId);
  if (plan) {
    console.log('Unlinking plan');
    await planLib.unlinkPlan(externalId);
  }
};

const getTierName = (tier) => {
  const planTiers = {
    Free: 'Free',
    Basic: 'Basic',
    Engage: 'Engage',
    Premium: 'Premium',
    Pro: 'Pro',
    Conference: 'Conference',
    Presentation: 'Presentation',
    ConferencePlus: 'Conference Plus',
    Web: 'Web Only',
    noPlan: 'noPlan',
    enterprise: 'enterprise',
    chatFree: 'ChatFree',
    chatPro: 'chatPro'
  };
  return planTiers[tier] || null;
};

const getMediums = (mediums) => {
  const mediumList = (mediums || 'web,sms,twitter').split(',');
  return mediumList.length ? {
    sms: mediumList.includes('sms'),
    web: mediumList.includes('web'),
    twitter: mediumList.includes('twitter')
  } : {
    sms: true,
    web: true,
    twitter: true
  };
};

// We either link to this Stripe plan, or create it
const processActiveStripePlan = async ({
  planName,
  planLength,
  externalId,
  price,
  recurringPrice,
  responses,
  participants,
  mediums
}) => {
  const [tier, location, userStatus] = planName.split('.');
  const mediumObj = getMediums(mediums);
  const tierName = getTierName(tier);
  if (!tierName) return;
  const Tier = await PlanCharacteristics.tier(tierName);
  const Location = await PlanCharacteristics.location(location);
  const UserStatus = await PlanCharacteristics.userStatus(userStatus);
  const Length = await PlanCharacteristics.length(planLength);
  const Medium = await PlanCharacteristics.medium(mediumObj);
  if (!Tier ||
     !Location ||
     !UserStatus ||
     !Length ||
     !Medium) {
    return;
  }
  const characteristics = {
    tierId: Tier.id,
    locationId: Location.id,
    userStatusId: UserStatus.id,
    lengthId: Length.id,
    mediumId: Medium.id
  };
  const plan = await planLib.getPlanByCharacteristics(characteristics);
  if (plan) {
    console.log('Updating plan');
    await planLib.updatePlanData({
      planId: plan.id,
      externalId,
      price,
      recurringPrice: recurringPrice / (Length.name === 'year' ? 12 : 1),
      responses: responses / (Length.name === 'year' ? 12 : 1),
      participants
    });
  } else {
    console.log('Creating new plan');
    await planLib.setupNewPlan(Object.assign(
      characteristics, {
      externalId,
      price,
      recurringPrice: recurringPrice / (Length.name === 'year' ? 12 : 1),
      responses: responses / (Length.name === 'year' ? 12 : 1),
      participants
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
  switch (type) {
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
          mediums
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
        mediums
      });
    break;
  }
};

export default {
  handle
};