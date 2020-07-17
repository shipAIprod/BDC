import * as featureLib from '../../lib/features';

export const toJSON = (req, res) => {
  const {
    data: {
      feature,
      features
    }
  } = req;

  if (feature) {
    return res.json(featureLib.toJSON(feature.get()));
  }
  if (features) {
    return res.json(features.map((feature) => featureLib.toJSON(feature.get())));
  }

  res.sendStatus(404);
};