const puppeteer = require('puppeteer');
var browser = null;

const cleanup = async () => {
  if (!browser) return;
  try {
    await browser.close();
  } catch (e) {
    console.log(new Date, 'Failed to close browser', e);
  } finally {
    browser = null;
  }
};

const init = async () => {
  try {
    await cleanup();
    browser = await puppeteer.launch({
      headless: true,
      args: ['--no-sandbox']
    });
    browser.once('disconnected', init);
  } catch (e) {
    console.log(new Date, 'Failed to init browser', e);
    browser = null;
    setTimeout(init, 1000);
  }
};

export const parseFacebookPoll = async (pageId, postId) => {
  if (!browser || !pageId || !postId ||
    typeof pageId !== 'number' ||
    typeof postId !== 'number') {
    return {};
  }

  const pollTypes = {
    regular: {
      percentageClass: '_2utn',
      pollItemClass: '_2utf',
      optionTextClass: '_2utm',
      totalVotesClass: '_204q',
    },
    image: {
      percentageClass: '_22tv',
      pollItemClass: '_204u',
      optionTextClass: '_1gt-',
      optionTextElement: 'span',
      totalVotesClass: '_204q',
    },
  };

  const loginGateClass = '._585r._50f4';

  try {
    var response;

    var page = await browser.newPage();
    await page.goto(`https://www.facebook.com/${pageId}/posts/${postId}`, {
      timeout: 20000
    });

    const pollTypeTest = await Promise.race([
      page.waitFor(loginGateClass, { timeout: 5000 }),
      page.waitFor(`.${pollTypes.regular.percentageClass}`, { timeout: 5000 }),
      page.waitFor(`.${pollTypes.image.percentageClass}`, { timeout: 5000 }),
    ]);

    if(pollTypeTest._remoteObject.description.indexOf(loginGateClass) !== -1) {
      throw new Error('Page is login gated');
    }
    let selectedPollType = 'regular';
    if (pollTypeTest._remoteObject.description.indexOf(pollTypes.image.percentageClass) !== -1) {
      selectedPollType = 'image';
    }

    const totalVotes = await page.evaluate(() => {
      let votesString = document.getElementsByClassName('_204q')[0].textContent.toLowerCase().split(' ')[0];
      if (votesString.indexOf('k') !== -1) {
        votesString = votesString.replace('k', '') * 1000;
      } else if (votesString.indexOf('m') !== -1) {
        votesString = votesString.replace('m', '') * 1000000;
      }
      return (isNaN(+votesString) ? 0 : +votesString);
    });

    const options = await page.evaluate((total, selectors) => {
      let elements = [];
      if (document.getElementsByClassName(selectors.pollItemClass).length) {
        elements = Array.prototype.slice.call(document.getElementsByClassName(selectors.pollItemClass));
      }
      const opts = {};

      for (const element of elements) {
        const percentage = Math.round((parseInt(element.getElementsByClassName(selectors.percentageClass)[0].innerText) / 100) * total);
        let optionName = element.getElementsByClassName(selectors.optionTextClass)[0];
        if (selectors.optionTextElement) {
          optionName = optionName.getElementsByTagName(selectors.optionTextElement)[0].innerText.toLowerCase().trim();
        } else {
          optionName = optionName.innerText.toLowerCase().trim();
        }
        if (opts[optionName]) continue;
        opts[optionName] = percentage;
      }

      return opts;
    }, totalVotes, pollTypes[selectedPollType]);

    response = options;
  } catch (err) {
    console.log(new Date, `parseFBPost failed [${pageId}][${postId}]:`, err);
    response = {};
  } finally {
    await page.close();
  }
  return response;
};

const waitForFrame = async (page) => {
  const frames = page.frames();
  const framePromises = [];
  for (let i = 0; i < frames.length; ++i) {
    if (!frames.hasOwnProperty(i)) continue;
    framePromises.push(frames[i].waitForSelector('.PollXChoice', { timeout: 5000 }));
  }
  return await Promise.race(framePromises);
};

const timeOutPromise = (t) => new Promise((y, n) => setTimeout(y, t));

export const parseTwitterPoll = async (url, cb) => {
  if (!browser || !url) {
    return cb({});
  }

  try {
    var page = await browser.newPage();
    let missingFrameCleanUpT = null;

    const cleanUpPage = async (data = {}) => {
      try {
        if (typeof page === 'object') {
          await page.close();
        }
      } catch (e) {
        console.log(new Date, 'Failed to clean up page', e);
      } finally {
        cb(data);
      }
    };

    const getResults = async () => {
      clearTimeout(missingFrameCleanUpT);
      var result = {};
      try {
        const frame = await waitForFrame(page);
        const total = await frame.$eval('.PollXChoice-footer--total', (el) => {
          return +el.textContent.replace(/[^0-9]/g, '');
        });
        const options = await frame.$$eval('.PollXChoice-choice', (items, total) => {
          return items.map((el) => {
            const optionData = el.textContent.split(/\n/).join('').split('%');
            return {
              optionName: optionData[1],
              percentage: +optionData[0],
              votes: Math.round(total * +optionData[0] / 100),
            };
          });
        }, total);

        for (const option of options) {
          result[option.optionName.trim().toLowerCase()] = option.votes;
        }

        await cleanUpPage(result);
      } catch (err) {
        console.log(new Date, 'TwitterPoll parser failed on event', err);
        await cleanUpPage();
      }
    };

    await page.goto(url, {
      timeout: 20000
    });
    page.once('error', cleanUpPage);
    missingFrameCleanUpT = setTimeout(cleanUpPage, 20000);
    page.once('frameattached', getResults);
  } catch (err) {
    console.log(new Date, `TwitterPoll parser failed [${url}]:`, err);
    await cleanUpPage();
  }
};

init();
