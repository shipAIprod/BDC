import { urlToQRCode } from '../../lib/qr';

export const getQRCode = async (req, res, next) => {
  try {
    const { eventCode } = req.params;
    const url = `${process.env.SERVER_ORIGIN}/${process.env.API_ROOT}play/event/${eventCode}`;
    const qrCode = await urlToQRCode(url);
    res.send({ img: qrCode });
  } catch (err) {
    next(err);
  }
};
