const puppeteer = require('puppeteer');

export const getVotesFromPost = async (pageId, postId) => {
  if(!pageId || !postId ||
     typeof pageId !== 'number' ||
     typeof postId !== 'number') {
    return {};
  }

  try {
    var browser = await puppeteer.launch({
      headless: true,
      args:['--no-sandbox']
    });
    var response;

    const page = await browser.newPage();
    await page.goto(`https://www.facebook.com/${pageId}/posts/${postId}`);
    await Promise.race([
      page.waitFor('._2utn', { timeout: 5000 }),
      page.waitFor('._2utm', { timeout: 5000 }),
      page.waitFor('._204q', { timeout: 5000 }),
    ]);

    const totalVotes = await page.evaluate(() => {
      const votes = document.getElementsByClassName('_204q')[0].textContent;
      return votes ? +votes.split(' ')[0] : 0;
    });

    const options = await page.evaluate((total) => {
      const elements = document.getElementsByClassName('_2utf').length ? Array.prototype.slice.call(document.getElementsByClassName('_2utf')) : [];
      const opts = {};

      for (const element of elements) {
        const percentage = Math.floor((parseInt(element.getElementsByClassName('_2utn')[0].innerText) / 100) * total);
        const optionName = element.getElementsByClassName('_2utm')[0].innerText.toLowerCase().trim();
        if(opts[optionName]) continue;
        opts[optionName] = percentage;
      }

      return opts;
    }, totalVotes);

    response = options;
  } catch (err) {
    console.log('parseFBPost failed:', err);
    response = {};
  }
  browser && browser.close();
  console.log('getVotesFromPost', pageId, postId, response);
  return response;
};