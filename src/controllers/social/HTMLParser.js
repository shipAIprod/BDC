const puppeteer = require('puppeteer');
var browser = null;

const cleanup = async () => {
  if(!browser) return;
  try {
    await browser.close();
  } catch(e) {
    console.log('Failed to close browser', e);
  } finally {
    browser = null;
  }
};

const init = async () => {
  try {
    await cleanup();
    browser = await puppeteer.launch({
      headless: true,
      args:['--no-sandbox']
    });
    browser.isClosed = false;
    browser.process().once('close', () => {
      browser.isClosed = true;
    });
  } catch(e) {
    console.log('Failed to init browser', e);
    browser = null;
  }
};

export const parseFacebookPoll = async (pageId, postId) => {
  if(!browser || !pageId || !postId ||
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

  try {
    var response;

    var page = await browser.newPage();
    await page.goto(`https://www.facebook.com/${pageId}/posts/${postId}`);

    const pollTypeTest = await Promise.race([
      page.waitFor(`.${pollTypes.regular.percentageClass}`, { timeout: 5000 }),
      page.waitFor(`.${pollTypes.image.percentageClass}`, { timeout: 5000 }),
    ]);
    let selectedPollType = 'regular';
    if(pollTypeTest._remoteObject.description.indexOf(pollTypes.image.percentageClass) !== -1) {
      selectedPollType = 'image';
    }

    const totalVotes = await page.evaluate(() => {
      const votes = document.getElementsByClassName('_204q')[0].textContent;
      return votes ? +votes.split(' ')[0] : 0;
    });

    const options = await page.evaluate((total, selectors) => {
      let elements = [];
      if(document.getElementsByClassName(selectors.pollItemClass).length) {
        elements = Array.prototype.slice.call(document.getElementsByClassName(selectors.pollItemClass));
      }
      const opts = {};

      for (const element of elements) {
        const percentage = Math.round((parseInt(element.getElementsByClassName(selectors.percentageClass)[0].innerText) / 100) * total);
        let optionName = element.getElementsByClassName(selectors.optionTextClass)[0];
        if(selectors.optionTextElement) {
          optionName = optionName.getElementsByTagName(selectors.optionTextElement)[0].innerText.toLowerCase().trim();
        } else {
          optionName = optionName.innerText.toLowerCase().trim();
        }
        if(opts[optionName]) continue;
        opts[optionName] = percentage;
      }

      return opts;
    }, totalVotes, pollTypes[selectedPollType]);

    response = options;
  } catch (err) {
    console.log('parseFBPost failed:', err);
    response = {};
  } finally {
    await page.close();
  }
  return response;
};

const waitForFrame = async (page) => {
  const frames = page.frames();
  const framePromises = [];
  for(let i = 0; i < frames.length; ++i) {
    if(!frames.hasOwnProperty(i)) continue;
    framePromises.push(frames[i].waitForSelector('.PollXChoice', { timeout: 5000 }));
  }
  return await Promise.race(framePromises);
};

export const parseTwitterPoll = async (url, cb) => {
  if(!browser || !url) {
    return cb({});
  }

  try {
    var page = await browser.newPage();
    await page.goto(url);

    page.once('frameattached', async () => {
      var result = {};
      try {
        const frame = await waitForFrame(page);
        const total = await frame.$eval('.PollXChoice-footer--total', (el) => {
          return +el.textContent.replace(/[^0-9]/g,'');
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

        cb(result);
      } catch(err) {
        console.log('TwitterPoll parser failed on event', err);
        cb({});
        browser.isClosed && init();
      } finally {
        await page.close();
      }
    });
  } catch (err) {
    console.log('TwitterPoll parser failed', err);
    await page.close();
    cb({});
    browser.isClosed && init();
  }
};

init();
