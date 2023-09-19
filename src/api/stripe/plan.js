import * as planLib from '../../lib/plans';
import * as hubspotLib from '../../lib/hubspot';
import PlanCharacteristics from './characteristics';
import * as Sentry from '@sentry/node';

// If we have this Stripe plan linked to one of our plans, break the link
const processInActiveStripePlan = async (externalId) => {
  let plan = await planLib.getPlanByExternalId(externalId);
  if (plan) {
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
    ChatFree: 'ChatFree',
    ChatPro: 'chatPro',
    ChatLite: 'chatLite',
    ChatPlus: 'chatPlus',
    EngagePlus: 'Engage Plus',
    EngagePlusLP: 'Engage Plus (Limited Pricing)',
    EngagePro: 'Engage Pro',
    EngagePlatinum: 'Engage Platinum'
  };
  return planTiers[tier] || null;
};

const getMediums = (mediums) => {
  const mediumList = (mediums || 'web,sms,twitter').split(',');
  return mediumList.length ? {
    sms: mediumList.includes('sms'),
    web: mediumList.includes('web'),
    twitter: mediumList.includes('twitter'),
    chat: mediumList.includes('chat')
  } : {
    sms: true,
    web: true,
    twitter: true,
    chat: false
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
  mediums,
  sku,
  needToContact
}) => {
  const [tier, location, userStatus] = planName.split('.');
  Sentry.configureScope((scope) => {
    scope.setTag('tier', tier);
    scope.setTag('location', location);
    scope.setTag('userStatus', userStatus);
  });
  const mediumObj = getMediums(mediums);
  const tierName = getTierName(tier);
  Sentry.configureScope((scope) => {
    scope.setTag('tierName', tierName);
  });
  if (!tierName) {
    Sentry.captureMessage('no tier name');
    return;
  }
  const Tier = await PlanCharacteristics.tier(tierName);
  const Location = await PlanCharacteristics.location(location);
  const UserStatus = await PlanCharacteristics.userStatus(userStatus);
  const Length = await PlanCharacteristics.length(planLength);
  const Medium = await PlanCharacteristics.medium(mediumObj);
  Sentry.configureScope((scope) => {
    scope.setTag('Tier', (Tier || {}).id);
    scope.setTag('Location', (Location || {}).id);
    scope.setTag('UserStatus', (UserStatus || {}).id);
    scope.setTag('Length', (Length || {}).id);
    scope.setTag('Medium', (Medium || {}).id);
  });
  if (!Tier ||
     !Location ||
     !UserStatus ||
     !Length ||
     !Medium) {
    Sentry.captureMessage('missing data');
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
  Sentry.configureScope((scope) => {
    scope.setTag('plan', plan);
  });
  if (plan) {
    await planLib.updatePlanData({
      planId: plan.id,
      externalId,
      price,
      recurringPrice: recurringPrice / (Length.name === 'year' ? 12 : 1),
      responses: responses / (Length.name === 'year' ? 12 : 1),
      participants,
      sku,
      needToContact
    });
    await hubspotLib.updateProduct({
      price: recurringPrice,
      name: tierName,
      externalId,
      sku
    });
    Sentry.captureMessage('plan updated');
  } else {
    await planLib.setupNewPlan(Object.assign(
      characteristics, {
      externalId,
      price,
      recurringPrice: recurringPrice / (Length.name === 'year' ? 12 : 1),
      responses: responses / (Length.name === 'year' ? 12 : 1),
      participants,
      sku,
      needToContact: needToContact === 1
    }));
    await hubspotLib.createProduct({
      price: recurringPrice,
      name: tierName,
      externalId,
      sku,
    });
    Sentry.captureMessage('new plan added');
  }
};

/**
 * Here, we make sure our plans are in sync with Stripe
 * @param {import('stripe').Stripe.Event} event 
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
          mediums,
          planName,
          needToContact
        },
        name,
        nickname: sku,
        interval: planLength
      } = event.data.object;

      await processInActiveStripePlan(externalId);
      (+showPlan === 1) && await processActiveStripePlan({
        planName,
        name,
        planLength,
        externalId,
        recurringPrice: Math.round(amount / 100),
        price,
        responses,
        participants,
        mediums,
        sku,
        needToContact: +needToContact
      });
      break;
  }
};

export default {
  handle
};
