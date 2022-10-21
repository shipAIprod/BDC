import { promisify } from 'util';
import * as QRCode from 'qrcode';

const getBase64QRCode = promisify(QRCode.toDataURL);

export const getQRCode = async (req, res, next) => {
  try {
    const {
      query: {
        link
      }
    } = req;
    const qrCode = await getBase64QRCode(link);
    res.send({ img: qrCode });
  } catch (err) {
    next(err);
  }
};
