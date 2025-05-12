import moment from 'moment';

export const getMonthsToFilter = (startTime) => {
  const start = moment(startTime);
  const end = moment();

  const formatMonth = (date) => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return `${months[date.month()]} ${date.year()}`;
  };

  const months = new Set();
  let current = start.clone();

  while (current.isSameOrBefore(end, 'month')) {
    months.add(formatMonth(current));
    current.add(1, 'month');
  }

  return Array.from(months);
};