
/*
  Here, we make sure our plans are in sync with Stripe
*/
const handle = (event) => {
  const { type } = event;
  switch(type) {
    case 'plan.created':
    // ignore
    case 'plan.deleted':
    // if an active plan for us, re-write to null
    case 'plan.updated':
    // check the name for characteristics <tier>.<location>.<user_type>
    // check the recurring length (monthly/yearly)
    // if show: 1, link it to a plan of ours via externalId
    // if we dont have this plan, add it (if missing any identifying parameter like location, ignore)
    // if show: 0 or key missing, de-link it from a plan of ours or ignore
    // the plans we currently have: US, standard
    break;
  }
};

export default {
  handle
};