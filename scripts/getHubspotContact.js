'use strict';

const { Client } = require('@hubspot/api-client');
const path = require('path');
const ecosystemConfig = require(path.join(__dirname, '..', 'ecosystem.config.js'));

const args = process.argv;
const emailIndex = args.indexOf('--email');
const envIndex = args.indexOf('--env');

if (emailIndex === -1 || !args[emailIndex + 1]) {
  console.error('Usage: node scripts/getHubspotContact.js --email <email> [--env <environment>]');
  console.error('Example: node scripts/getHubspotContact.js --email user@example.com --env staging');
  process.exit(1);
}

const email = args[emailIndex + 1];
const requestedEnv = envIndex !== -1 && args[envIndex + 1] ? args[envIndex + 1] : 'staging';

// Map environment names to ecosystem config keys
const envMap = {
  staging: 'env_staging',
  preprod: 'env_preprod',
  prod: 'env_prod',
  production: 'env_prod',
  development: 'env',
  local: 'env',
  docker: 'env_docker'
};

const envKey = envMap[requestedEnv] || 'env_staging';
const envConfig = ecosystemConfig.apps[0][envKey];

if (!envConfig) {
  console.error(`Error: Environment configuration '${envKey}' not found in ecosystem.config.js`);
  process.exit(1);
}

// Set environment variables from ecosystem config
Object.keys(envConfig).forEach((key) => {
  process.env[key] = envConfig[key];
});

const environment = envConfig.NODE_ENV || requestedEnv;
const HUBSPOT_API_KEY = envConfig.HUBSPOT_API_KEY;

if (!HUBSPOT_API_KEY) {
  console.error(`Error: HUBSPOT_API_KEY not found in ${envKey} configuration`);
  process.exit(1);
}

const hubSpotClient = new Client({
  accessToken: HUBSPOT_API_KEY
});

const findContactByEmail = async (email) => {
  try {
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
            {
              propertyName: 'environment',
              operator: 'EQ',
              value: environment
            }
          ],
        },
      ],
    });

    return contact;
  } catch (err) {
    console.error('Error searching for contact:', err);
    throw err;
  }
};

const getContactProperties = async (contactId) => {
  try {
    // Get contact with all properties
    // HubSpot API: if properties array is not provided, it returns default properties only
    // We need to explicitly request custom properties or use associations parameter
    // Try getting with explicit properties list first, then fallback to all
    const propertiesList = [
      'firstname',
      'lastname',
      'email',
      'phone',
      'company',
      'country',
      'zip',
      'subscription',
      'plan_sku',
      'prev_plan',
      'plan_interval',
      'account_status',
      'industry_sector',
      'plan_expiry_date',
      'plan_start_date',
      'cancellation_date',
      'reason_for_cancellation',
      'sign_up_date',
      'engage_usage',
      'achieve_with_engage',
      'onboarding_synced_at',
      'environment',
    ];
    
    const contact = await hubSpotClient.crm.contacts.basicApi.getById(contactId, propertiesList);
    return contact;
  } catch (err) {
    console.error('Error retrieving contact properties:', err);
    throw err;
  }
};

const formatDate = (timestamp) => {
  if (!timestamp) return 'N/A';
  
  try {
    let date;
    if (typeof timestamp === 'string') {
      // Try parsing as ISO string first
      date = new Date(timestamp);
      // If that fails, try parsing as number
      if (isNaN(date.getTime())) {
        date = new Date(parseInt(timestamp, 10));
      }
    } else if (typeof timestamp === 'number') {
      // If it's a number, check if it's in seconds or milliseconds
      // HubSpot typically uses milliseconds, but check if it's seconds (less than year 2000)
      if (timestamp < 946684800000) {
        // Likely in seconds, convert to milliseconds
        date = new Date(timestamp * 1000);
      } else {
        date = new Date(timestamp);
      }
    } else {
      date = new Date(timestamp);
    }
    
    if (isNaN(date.getTime())) {
      return 'Invalid date';
    }
    
    return date.toISOString();
  } catch (err) {
    return 'Invalid date';
  }
};

const formatValue = (value) => {
  if (value === null || value === undefined) return 'N/A';
  if (typeof value === 'string' && value.trim() === '') return '(empty)';
  return value;
};

const formatOnboardingValue = (value) => {
  if (!value) return 'N/A';
  if (typeof value === 'string' && value.includes(';')) {
    // Split semicolon-separated values and format nicely
    return value.split(';').map(v => v.trim()).filter(v => v).join(', ');
  }
  return value;
};

const displayContactInfo = (contact) => {
  console.log('\n=== HubSpot Contact Information ===\n');
  console.log(`Contact ID: ${contact.id}`);
  
  try {
    console.log(`Created At: ${formatDate(contact.createdAt)}`);
  } catch (err) {
    console.log(`Created At: ${contact.createdAt || 'N/A'}`);
  }
  
  try {
    console.log(`Updated At: ${formatDate(contact.updatedAt)}`);
  } catch (err) {
    console.log(`Updated At: ${contact.updatedAt || 'N/A'}`);
  }
  
  const properties = contact.properties || {};
  
  // Display onboarding information section
  console.log('\n--- Onboarding Information ---\n');
  console.log(`Industry Sector: ${formatValue(properties.industry_sector)}`);
  console.log(`Engage Usage: ${formatOnboardingValue(properties.engage_usage)}`);
  console.log(`Achieve with Engage: ${formatOnboardingValue(properties.achieve_with_engage)}`);
  console.log(`Onboarding Synced At: ${formatValue(properties.onboarding_synced_at)}`);
  
  console.log('\n--- All Properties ---\n');

  const propertyKeys = Object.keys(properties).sort();

  propertyKeys.forEach((key) => {
    const value = properties[key];
    console.log(`${key}: ${formatValue(value)}`);
  });

  if (propertyKeys.length === 0) {
    console.log('No properties found');
  }

  console.log('\n=== End of Contact Information ===\n');
};

(async function () {
  try {
    console.log(`Searching for contact with email: ${email}`);
    console.log(`Environment: ${environment} (from ${envKey})\n`);

    const contact = await findContactByEmail(email);

    if (!contact) {
      console.log(`No contact found with email: ${email} in environment: ${environment}`);
      process.exit(0);
    }

    console.log(`Contact found! Retrieving full properties...\n`);
    const fullContact = await getContactProperties(contact.id);
    displayContactInfo(fullContact);
  } catch (err) {
    console.error('Failed to retrieve contact:', err.message);
    if (err.body && err.body.message) {
      console.error('HubSpot error:', err.body.message);
    }
    process.exit(1);
  }
})();

