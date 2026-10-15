import { Client } from '@hubspot/api-client';
import * as Sentry from '@sentry/node';
import {
  getIndustryLabel,
  getUsageLabels,
  getGoalsLabels,
} from '../onboarding/constants';

const { NODE_ENV, HUBSPOT_API_KEY } = process.env;

const hubSpotClient = new Client({
  accessToken: HUBSPOT_API_KEY
});

const toHubspotDate = (date) =>
  date ? new Date(date).setUTCHours(0, 0, 0, 0) : undefined;

const clearUndefinedProperties = (obj) =>
  Object.keys(obj).reduce((newObj, key) => {
    if (obj[key] !== undefined) newObj[key] = obj[key];
    return newObj;
  }, {});

/**
 * Maps internal plan_tier.name to HubSpot contact subscription / prev_plan labels.
 * Legacy tier `Engage Old` (pre-rename Engage) maps to the same HubSpot label as `Engage`.
 * @param {string|undefined|null} tierName
 * @returns {string|undefined}
 */
export const toHubSpotSubscriptionLabel = (tierName) => {
  if (tierName == null || tierName === '') return undefined;
  const s = String(tierName).trim();
  if (s.startsWith('Digital Joy ')) return s;
  if (s === 'Engage Old') return 'Digital Joy Engage';
  if (s === 'Engage' || s.startsWith('Engage ')) return `Digital Joy ${s}`;
  return s;
};

export const createCustomer = ({ name, email, plan, expiresAt, createdAt }) => {
  const [firstname, lastname] = name.split(' ');
  return hubSpotClient.crm.contacts.basicApi.create({
    properties: {
      firstname,
      lastname,
      email,
      subscription: toHubSpotSubscriptionLabel(
        plan != null && plan !== '' ? plan : 'Engage'
      ),
      plan_expiry_date: toHubspotDate(expiresAt),
      // Real signup time, not onboarding completion — Welcome workflow must not enroll on this.
      sign_up_date: toHubspotDate(createdAt || Date.now()),
      account_status: 'Active',
      environment: NODE_ENV
    },
  });
};

const searchContacts = async (filters) => {
  const {
    results: [contact],
  } = await hubSpotClient.crm.contacts.searchApi.doSearch({
    filterGroups: [{ filters }],
    properties: [
      'email',
      'environment',
      'onboarding_completed_at',
      'onboarding_synced_at',
      'sign_up_date',
    ],
  });
  return contact || null;
};

export const findContactByEmail = async (email) => {
  const emailFilter = {
    propertyName: 'email',
    operator: 'EQ',
    value: email,
  };

  try {
    const withEnv = await searchContacts([
      emailFilter,
      {
        propertyName: 'environment',
        operator: 'EQ',
        value: NODE_ENV,
      },
    ]);
    if (withEnv) return withEnv;

    // Tracking-script contacts may lack `environment`. Reuse them instead of creating a duplicate.
    const any = await searchContacts([emailFilter]);
    if (!any) return null;
    const env = any.properties && any.properties.environment;
    if (env && env !== NODE_ENV) return null;
    return any;
  } catch (err) {
    console.error('[findContactByEmail] Error searching for contact:', err);
    return null;
  }
};

export const hasOnboardingCompletionSignal = (contact) => {
  const properties = contact && contact.properties;
  if (!properties) return false;
  return !!(properties.onboarding_completed_at || properties.onboarding_synced_at);
};

export const buildOnboardingHubSpotProperties = ({
  industry,
  usage,
  goals,
  completedAt,
  name,
  plan,
  expiresAt,
  createdAt,
}) => {
  const industryLabel = industry ? getIndustryLabel(industry) : undefined;
  const usageLabels = usage && usage.length ? getUsageLabels(usage) : [];
  const goalsLabels = goals && goals.length ? getGoalsLabels(goals) : [];
  const completionDate = toHubspotDate(completedAt || Date.now());

  // Split name the same way createCustomer does
  const [firstname, lastname] = name ? name.split(' ') : [undefined, undefined];

  return clearUndefinedProperties({
    // Properties that createCustomer sets but were missing on reused contacts
    firstname,
    lastname,
    subscription: toHubSpotSubscriptionLabel(
      plan != null && plan !== '' ? plan : 'Engage'
    ),
    plan_expiry_date: toHubspotDate(expiresAt),
    sign_up_date: toHubspotDate(createdAt),
    account_status: 'Active',
    // Boolean flag the HubSpot workflow depends on
    onboarding_completed: true,
    // Original onboarding properties
    industry_sector: industryLabel,
    engage_usage: usageLabels.length ? usageLabels.join(';') : undefined,
    achieve_with_engage: goalsLabels.length ? goalsLabels.join(';') : undefined,
    environment: NODE_ENV,
    // Welcome Onboarding workflow should enroll on this, not contact create / sign_up_date.
    onboarding_completed_at: completionDate,
    onboarding_synced_at: completionDate,
  });
};

export const addDeal = async ({ email, amount, plan, paymentDate, length, externalId }) => {
  try {
    const contact = await findContactByEmail(email);
    const product = await findProductByExternalId(externalId);

    if (!contact || !product) return;

    const usageTime = length === 'year' ? 31536000000 : 2592000000;
    const expiredAt = toHubspotDate(Date.now() + usageTime);

    const deal = await hubSpotClient.crm.deals.basicApi.create({
      properties: {
        amount: product.properties.amount || (length === 'year' ? amount * 12 : amount),
        dealname: plan,
        payment_date: toHubspotDate(paymentDate),
        closedate: expiredAt,
        environment: NODE_ENV
      },
    });

    await attachDealToContact(deal.id, contact.id);
    await attachProudctToDeal(product.id, deal.id);
  } catch (err) {
    console.error('Failed to add deal', err);
    Sentry.captureException(err);
  }
};

const createLineItem = (productId) =>
  hubSpotClient.crm.lineItems.basicApi.create({
    properties: {
      hs_product_id: productId,
    },
  });

const attachDealToContact = (dealId, contactId) =>
  hubSpotClient.crm.deals.associationsApi.create(dealId, 'contact', contactId, 'deal_to_contact');

const attachProudctToDeal = async (productId, dealId) => {
  const lineItem = await createLineItem(productId);
  await hubSpotClient.crm.lineItems.associationsApi.create(lineItem.id, 'deal', dealId, 'line_item_to_deal');
};

/**
 * Update hubspot contact by email
 * @param {String} email
 * @param {Object} params
 * @param {String} params.plan - Internal tier name; mapped to HubSpot label for Engage family
 * @param {String} params.phone
 * @param {String} params.country
 * @param {String} params.company
 * @param {String} params.planInterval
 * @param {String} params.previousPlan - Internal tier name; mapped like plan
 * @param {'Active'|'Cancelled'} params.accountStatus
 * @param {Number} params.planStartDate
 * @param {Number} params.planExpiryDate
 * @param {String} params.industrySector
 * @param {Number} params.cancellationDate
 * @param {Number} params.reasonForCancellation
 * @returns
 */
export const updateContact = async (
  email,
  {
    zip,
    sku,
    plan,
    phone,
    country,
    company,
    planInterval,
    previousPlan,
    accountStatus,
    planStartDate,
    planExpiryDate,
    industrySector,
    cancellationDate,
    reasonForCancellation,
  }
) => {
  try {
    const contact = await findContactByEmail(email);
    if (!contact) return;
    const properties = clearUndefinedProperties({
      zip,
      phone,
      country,
      company,
      plan_sku: sku,
      subscription: plan !== undefined ? toHubSpotSubscriptionLabel(plan) : undefined,
      prev_plan: previousPlan !== undefined ? toHubSpotSubscriptionLabel(previousPlan) : undefined,
      plan_interval: planInterval === 'year'
        ? 'Yearly'
        : planInterval === 'month' ? 'Month' : undefined,
      account_status: accountStatus,
      industry_sector: industrySector,
      reason_for_cancellation: reasonForCancellation,
      plan_expiry_date: toHubspotDate(planExpiryDate),
      plan_start_date: toHubspotDate(planStartDate),
      cancellation_date: toHubspotDate(cancellationDate),
    });
    const updatedContact = await hubSpotClient.crm.contacts.basicApi.update(contact.id, { properties });
    return updatedContact;
  } catch (err) {
    console.error(err);
    Sentry.captureException(err);
  }
};

const updatePlanProperties = async (name) => {
  try {
    const option = {
      label: name,
      value: name,
    };

    const [previousPlanProperty, currentPlanProperty, subscriptionProperty] = await Promise.all([
      hubSpotClient.crm.properties.coreApi.getByName('contact', 'prev_plan'),
      hubSpotClient.crm.properties.coreApi.getByName('contact', 'current_plan'),
      hubSpotClient.crm.properties.coreApi.getByName('contact', 'subscription')
    ]);

    const comparator = (name) => (opt) => opt.label === name && opt.value === name;

    const hasPreviousPlanOption = !!previousPlanProperty.options.find(comparator(name));
    const hasCurrentPlanOption = !!currentPlanProperty.options.find(comparator(name));
    const hasSubscriptionOption = !!subscriptionProperty.options.find(comparator(name));

    const promises = [];

    !hasPreviousPlanOption && promises.push(
      hubSpotClient.crm.properties.coreApi.update('contact', 'prev_plan', {
        options: [...previousPlanProperty.options, option]
      })
    );
    !hasCurrentPlanOption && promises.push(
      hubSpotClient.crm.properties.coreApi.update('contact', 'current_plan', {
        options: [...currentPlanProperty.options, option]
      })
    );
    !hasSubscriptionOption && promises.push(
      hubSpotClient.crm.properties.coreApi.update('contact', 'subscription', {
        options: [...subscriptionProperty.options, option]
      })
    );

    await Promise.all(promises);
  } catch (err) {
    console.error('Failed to update plan properties', err);
    Sentry.captureException(err);
  }
};


export const createProduct = async ({ name, price, sku, externalId }) => {
  try {
    const product = await hubSpotClient.crm.products.basicApi.create({
      properties: {
        price,
        name,
        product_sku: sku,
        external_id: externalId,
        environment: NODE_ENV
      }
    });

    await updatePlanProperties(name);

    return product;
  } catch (err) {
    console.error('Failed to create product', err);
    Sentry.captureException(err);
  }
};

export const updateProduct = async ({ name, price, sku, externalId }) => {
  try {
    let product = await findProductByExternalId(externalId);

    if (!product) {
      return createProduct({ name, price, sku, externalId });
    }

    const updatedProduct = await hubSpotClient.crm.products.basicApi.update(product.id, {
      properties: {
        name,
        price,
        product_sku: sku,
      }
    });

    await updatePlanProperties(name);

    return updatedProduct;
  } catch (err) {
    console.error('Failed to update product', err);
    Sentry.captureException(err);
  }
};

const findProductByExternalId = async (externalId) => {
  const {
    results: [product],
  } = await hubSpotClient.crm.products.searchApi.doSearch({
    filterGroups: [
      {
        filters: [
          {
            propertyName: 'external_id',
            operator: 'EQ',
            value: externalId,
          },
          {
            propertyName: 'environment',
            operator: 'EQ',
            value: NODE_ENV
          }
        ],
      },
    ],
  });

  return product;
};

export const sendOnboardingToHubspot = async ({
  email,
  industry,
  usage,
  goals,
  contact,
  completedAt,
  name,
  plan,
  expiresAt,
  createdAt,
}) => {
  let contactToUpdate = contact;
  if (!contactToUpdate) {
    contactToUpdate = await findContactByEmail(email);
  }

  if (!contactToUpdate) {
    console.log('[sendOnboardingToHubspot] Contact not found');
    return;
  }

  if (hasOnboardingCompletionSignal(contactToUpdate)) {
    console.log('[sendOnboardingToHubspot] Already synced');
    return;
  }

  const properties = buildOnboardingHubSpotProperties({
    industry,
    usage,
    goals,
    completedAt,
    name,
    plan,
    expiresAt,
    createdAt,
  });

  try {
    await hubSpotClient.crm.contacts.basicApi.update(contactToUpdate.id, {
      properties,
    });
  } catch (err) {
    const body = (err && err.response && err.response.body) || (err && err.body) || (err && err.message);
    console.error('[sendOnboardingToHubspot] HubSpot update failed:', body);
    throw err;
  }
};

/**
 * Update industry in HubSpot for an existing contact
 * @param {Object} params - Parameters object
 * @param {String} params.email - User email
 * @param {String} params.industry - Industry internal ID
 * @returns {Promise<void>}
 */
export const updateIndustryInHubspot = async ({
  email,
  industry,
}) => {
  console.log('email', email);
  const contact= await findContactByEmail(email);
  console.log('contact', contact);
  if (!contact) {
    console.log('[updateIndustryInHubspot] Contact not found');
    return;
  }

  // Convert ID to label
  const industryLabel = industry ? getIndustryLabel(industry) : undefined;

  const properties = clearUndefinedProperties({
    industry_sector: industryLabel,
  });

  await hubSpotClient.crm.contacts.basicApi.update(contact.id, {
    properties,
  });
};
