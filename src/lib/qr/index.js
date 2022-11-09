import { promisify } from 'util';
import * as QRCode from 'qrcode';

const getBase64QRCode = promisify(QRCode.toDataURL);

export const urlToQRCode = async (url) => {
  const qrCode = await getBase64QRCode(url);
  return qrCode;
};
