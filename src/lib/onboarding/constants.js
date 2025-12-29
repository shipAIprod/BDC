/**
 * Onboarding options - Single source of truth
 * These constants are used by:
 * - HubSpot setup script
 * - Onboarding API endpoints
 * - Database persistence
 * - HubSpot sync logic
 */

/**
 * Industry options (single-select, mandatory)
 * Format: { internalId: 'label' }
 */
export const ONBOARDING_INDUSTRIES = {
  consulting: 'Consulting',
  education: 'Education',
  energy_utilities: 'Energy & Utilities',
  finance_banking: 'Finance & Banking',
  food_beverage: 'Food & Beverage',
  government_public_sector: 'Government & Public Sector',
  healthcare_medical: 'Healthcare & Medical',
  legal_services: 'Legal Services',
  manufacturing: 'Manufacturing',
  marketing_advertising: 'Marketing & Advertising',
  media_entertainment: 'Media & Entertainment',
  non_profit: 'Non-Profit',
  real_estate: 'Real Estate',
  retail_ecommerce: 'Retail & E-commerce',
  technology_software: 'Technology & Software',
  transportation_logistics: 'Transportation & Logistics',
  sports: 'Sports',
  other: 'Other',
};

/**
 * Usage options (multi-select, optional)
 * Format: { internalId: 'label' }
 */
export const ONBOARDING_USAGE = {
  meeting: 'Meeting',
  conference: 'Conference',
  education: 'Education',
  non_profit: 'Non-Profit',
  event: 'Event',
  personal: 'Personal',
};

/**
 * Goals options (multi-select, optional)
 * Format: { internalId: 'label' }
 */
export const ONBOARDING_GOALS = {
  entertain_audience: 'Entertain your audience',
  help_people_learn: 'Help people learn',
  inform_and_assess: 'Inform people and check their understanding',
  safe_feedback_space: 'Create a safe space for feedback and questions',
  decision_making: 'Involve people in decision-making',
  gather_ideas_insights: 'Gather ideas and insights',
  encourage_participation: 'Encourage participation in events or programs',
  build_community_trust: 'Build community and trust',
};

/**
 * Get all industry options with internal ID and label
 * @returns {Array<{id: string, label: string}>}
 */
export const getIndustryOptions = () => {
  return Object.keys(ONBOARDING_INDUSTRIES).map((id) => ({
    id,
    label: ONBOARDING_INDUSTRIES[id],
  }));
};

/**
 * Get all usage options with internal ID and label
 * @returns {Array<{id: string, label: string}>}
 */
export const getUsageOptions = () => {
  return Object.keys(ONBOARDING_USAGE).map((id) => ({
    id,
    label: ONBOARDING_USAGE[id],
  }));
};

/**
 * Get all goals options with internal ID and label
 * @returns {Array<{id: string, label: string}>}
 */
export const getGoalsOptions = () => {
  return Object.keys(ONBOARDING_GOALS).map((id) => ({
    id,
    label: ONBOARDING_GOALS[id],
  }));
};

/**
 * Validate industry ID
 * @param {String} industryId - Industry internal ID
 * @returns {Boolean}
 */
export const isValidIndustry = (industryId) => {
  return ONBOARDING_INDUSTRIES.hasOwnProperty(industryId);
};

/**
 * Validate usage IDs
 * @param {Array<String>} usageIds - Usage internal IDs
 * @returns {Boolean}
 */
export const isValidUsage = (usageIds) => {
  if (!Array.isArray(usageIds)) {
    return false;
  }
  return usageIds.every((id) => ONBOARDING_USAGE.hasOwnProperty(id));
};

/**
 * Validate goals IDs
 * @param {Array<String>} goalsIds - Goals internal IDs
 * @returns {Boolean}
 */
export const isValidGoals = (goalsIds) => {
  if (!Array.isArray(goalsIds)) {
    return false;
  }
  return goalsIds.every((id) => ONBOARDING_GOALS.hasOwnProperty(id));
};

/**
 * Get label for industry ID
 * @param {String} industryId - Industry internal ID
 * @returns {String|null}
 */
export const getIndustryLabel = (industryId) => {
  return ONBOARDING_INDUSTRIES[industryId] || null;
};

/**
 * Get labels for usage IDs
 * @param {Array<String>} usageIds - Usage internal IDs
 * @returns {Array<String>}
 */
export const getUsageLabels = (usageIds) => {
  if (!Array.isArray(usageIds)) {
    return [];
  }
  return usageIds
    .map((id) => ONBOARDING_USAGE[id])
    .filter((label) => label !== undefined);
};

/**
 * Get labels for goals IDs
 * @param {Array<String>} goalsIds - Goals internal IDs
 * @returns {Array<String>}
 */
export const getGoalsLabels = (goalsIds) => {
  if (!Array.isArray(goalsIds)) {
    return [];
  }
  return goalsIds
    .map((id) => ONBOARDING_GOALS[id])
    .filter((label) => label !== undefined);
};

// CommonJS exports for scripts
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    ONBOARDING_INDUSTRIES,
    ONBOARDING_USAGE,
    ONBOARDING_GOALS,
    getIndustryOptions,
    getUsageOptions,
    getGoalsOptions,
    isValidIndustry,
    isValidUsage,
    isValidGoals,
    getIndustryLabel,
    getUsageLabels,
    getGoalsLabels,
  };
}

