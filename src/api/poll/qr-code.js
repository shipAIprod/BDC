import { urlToQRCode } from '../../lib/qr';

export const getQRCode = async (req, res, next) => {
  try {
    const { eventCode } = req.params;
    const { pollGroupId, accountName } = req.query;
    const url = pollGroupId && accountName && process.env.NEXTGEN_CDN_ORIGIN
      ? `${process.env.NEXTGEN_CDN_ORIGIN}/pollGroups/${accountName}/pollgroup/${pollGroupId}`
      : `${process.env.SERVER_ORIGIN}${process.env.API_ROOT}play/event/${eventCode}`;
    const qrCode = await urlToQRCode(url);
    res.send({ img: qrCode });
  } catch (err) {
    next(err);
  }
};

export const getQRCodeVote = async (req, res, next) => {
  try {
    const {
      query: {
        linkStatic,
        linkDynamic
      }
    } = req;

    const qrCodeStatic = await urlToQRCode(linkStatic);
    const qrCodeDynamic = await urlToQRCode(linkDynamic);
    res.send({ imgStatic: qrCodeStatic, imgDynamic: qrCodeDynamic });
  } catch (err) {
    next(err);
  }
};