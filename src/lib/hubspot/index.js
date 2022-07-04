import { Client } from '@hubspot/api-client';

const hubSpotClient = new Client({
  apiKey: process.env.HUBSPOT_API_KEY,
});

const toHubspotDate = (date) =>
  date ? new Date(date).setUTCHours(0, 0, 0, 0) : undefined;

const clearUndefinedProperties = (obj) =>
  Object.keys(obj).reduce((newObj, key) => {
    if (obj[key] !== undefined) newObj[key] = obj[key];
    return newObj;
  }, {});

export const createCustomer = ({ name, email, plan, expiresAt }) => {
  const [firstname, lastname] = name.split(' ');
  return hubSpotClient.crm.contacts.basicApi.create({
    properties: {
      firstname,
      lastname,
      email,
      subscription: plan || 'Free',
      plan_expiry_date: toHubspotDate(expiresAt),
      sign_up_date: toHubspotDate(Date.now()),
      account_status: 'Active',
    },
  });
};

const findContactByEmail = async (email) => {
  const {
    results: [contact],
  } = await hubSpotClient.crm.contacts.searchApi.doSearch({
    filterGroups: [
      {
        filters: [
          {
            propertyName: 'email',
            operator: 'EQ',
            value: email,
          },
        ],
      },
    ],
  });

  return contact;
};

export const addDeal = async ({ email, amount, plan, paymentDate, length }) => {
  const contact = await findContactByEmail(email);
  if (!contact) return;

  const usageTime = length === 'year' ? 31536000000 : 2592000000;
  const expiredAt = toHubspotDate(Date.now() + usageTime);

  const deal = await hubSpotClient.crm.deals.basicApi.create({
    properties: {
      amount,
      dealname: plan,
      payment_date: toHubspotDate(paymentDate),
      closedate: expiredAt
    },
  });

  await hubSpotClient.crm.deals.associationsApi.create(deal.id, 'contact', contact.id, 'deal_to_contact');
};

/**
 * Update hubspot contact by email
 * @param {String} email
 * @param {Object} params
 * @param {String} params.plan
 * @param {String} params.phone
 * @param {String} params.country
 * @param {String} params.company
 * @param {String} params.planInterval
 * @param {String} params.previousPlan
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
  const contact = await findContactByEmail(email);
  if (!contact) return;
  const properties = clearUndefinedProperties({
    zip,
    phone,
    country,
    company,
    subscription: plan,
    prev_plan: previousPlan,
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
  return hubSpotClient.crm.contacts.basicApi.update(contact.id, { properties });
};
