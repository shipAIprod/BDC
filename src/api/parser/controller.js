const puppeteer = require('puppeteer');

const parser = async (url) => {
  const browser = await puppeteer.launch();
  const page = await browser.newPage();
  await page.goto(url);
  await Promise.race([
    page.waitFor('._2utn'),
    page.waitFor('._2utm'),
  ]);

  const options = await page.evaluate(() => {
    const elements = document.getElementsByClassName('_2utf').length ? Array.prototype.slice.call(document.getElementsByClassName('_2utf')) : [];

    const opts = [];

    for (const element of elements) {
      const percentage = element.getElementsByClassName('_2utn')[0].innerText;
      const optionName = element.getElementsByClassName('_2utm')[0].innerText;

      const option = opts.find(o => o.percentage === percentage && o.optionName === optionName);

      if (!option) {
        opts.push({ percentage, optionName });
      }
    }

    return opts;
  });

  return options;
};

export const facebookParser = async (req, res) => {
  const { url } = req.query;
  try {
    const options = await parser(url);
    return res.json(options);
  } catch ({ message }) {
    return res.status(400).json({ message });
  }
};
