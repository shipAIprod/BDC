export const getSearchPage = (req, res) => {
  res.render('admin-dashboard/userSearch', {
    basePath: process.env.API_ROOT,
    redirectPath: process.env.SERVER_ORIGIN
  });
};
