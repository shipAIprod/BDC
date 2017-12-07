export function getQAPage(req, res, next) {
  if (!req.params.id) {
    return res.status(404).end();
  }
  const uri = {};
  if (!isNaN(Number(req.params.id))) {
    return getPresentationPageByPollId(req.params.id, res);
  } else if (req.params.id.length === 64) {
    return getPresentationPageByLink(req.params.id, res);
  }
  return res.status(404).end();
}
