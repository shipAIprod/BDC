const puppeteer = require('puppeteer');

const getVotesFromPost = async (pageId, postId) => {
  if(!pageId || !postId ||
     typeof pageId !== 'number' ||
     typeof postId !== 'number') {
    return {};
  }

  const pollTypes = {
    regular: {
      percentage: '._2utn',
      pollItemClass: '_2utf',
      optionTextClass: '_2utm',
      totalVotesClass: '_204q',
    },
    image: {
      percentage: '._22tv',
      pollItemClass: '_204u',
      optionTextClass: '_1gt-',
      optionTextElement: 'span',
      totalVotesClass: '_204q',
    },
  };

  try {
    var browser = await puppeteer.launch({
      headless: true,
      args:['--no-sandbox']
    });
    var response;

    const page = await browser.newPage();
    await page.goto(`https://www.facebook.com/${pageId}/posts/${postId}`);

    const pollTypeTest = await Promise.race([
      page.waitFor(pollTypes.regular.percentage, { timeout: 5000 }),
      page.waitFor(pollTypes.image.percentage, { timeout: 5000 }),
    ]);
    let selectedPollType = 'regular';
    if(pollTypeTest._remoteObject.description.indexOf(pollTypes.image.percentage) !== -1) {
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
        const percentage = Math.floor((parseInt(element.getElementsByClassName(selectors.percentage)[0].innerText) / 100) * total);
        console.log('percentage', percentage);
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
    response = false;
  }
  browser && browser.close();
  console.log('response', response);
};

getVotesFromPost(1909279459309621, 2161923057378592);
