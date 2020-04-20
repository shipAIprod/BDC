import { promisify } from 'util';
import * as QRCode from 'qrcode';

const getBase64QRCode = promisify(QRCode.toDataURL);

export const getQRCode = async (req, res, next) => {
  try {
    const { eventCode } = req.params;
    const url = `${process.env.SERVER_ORIGIN}/${process.env.API_ROOT}play/event/${eventCode}`;
    const qrCode = await getBase64QRCode(url);
    res.send({ data: qrCode });
  } catch (err) {
    console.error(err); // eslint-disable-line
    next(err);
  }
};

export default {
  getQRCode,
};

