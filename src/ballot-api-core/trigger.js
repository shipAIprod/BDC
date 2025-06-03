import AWS from 'aws-sdk';
import ActivePollId from '../models/active_poll_id';
import { publishToSNS } from './publishToSNS';

const period = 20; // the period of calling the next update in seconds;
let scanCount = 0;

let finalCLB,
  lastTime = false;

export const handler = (event, context, callback) => {
  finalCLB = callback;
  callScanPeriodically();
};

const callScanPeriodically = () => {
  if (++scanCount < 3) {
    setTimeout(callScanPeriodically, period * 1000);
  } else {
    lastTime = true;
  }
  scanForPolls();
};

const scanForPolls = async (offset = 0) => {
  try {
    const limit = 100;
    const items = await ActivePollId.findAll({
      limit,
      offset,
      raw: true,
    });

    if (items.length === limit) {
      // If we got a full batch, there might be more
      await scanForPolls(offset + limit);
    }

    await callForMedias(items);
  } catch (err) {
    console.log('err', err);
    scanForPolls(offset);
  }
};

const callForMedias = async (items) => {
  if (items && items.length) {
    let item;
    for (let index in items) {
      item = items[index];
      console.log(item.FB);
      if (item.FB) {
        await publishToSNS(JSON.stringify({ pollId: item.pollId, type: 'FBPullerTrigger' }));
      }
    }
    if (lastTime) {
      console.log('<<<<<<< the triggering media SNS is finished');
      finalCLB(null);
    }
  }
};
