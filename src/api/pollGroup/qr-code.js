import { urlToQRCode } from '../../lib/qr';

export const getQRCode = async (req, res, next) => {
  try {
    const {
      query: {
        link
      }
    } = req;
    const qrCode = await urlToQRCode(link);
    res.send({ img: qrCode });
  } catch (err) {
    next(err);
  }
};
