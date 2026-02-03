export const TIMING_INTENTS = [
  {
    key: 'before',
    label: 'Before an Event',
    description: 'Prepare and plan ahead using audience insights.',
    iconClass: 'fa fa-calendar',
    backgroundColor: '#232c4e'
  },
  {
    key: 'live',
    label: 'Live Engagement',
    description: 'Engage your audience in real time.',
    iconClass: 'fa fa-bolt',
    backgroundColor: '#43282e'
  },
  {
    key: 'after',
    label: 'After an Event',
    description: 'Follow up after an event to learn and improve.',
    iconClass: 'fa fa-commenting-o',
    backgroundColor: '#3b1d46'
  },
  {
    key: 'anytime',
    label: 'Ongoing / Anytime',
    description: 'Collect insights and educate your audience anytime.',
    iconClass: 'fa fa-refresh',
    backgroundColor: '#263042'
  }
];

export const TIMING_INTENT_KEYS = TIMING_INTENTS.map((t) => t.key);

