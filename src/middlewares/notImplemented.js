export const notImplemented = (req, res) => {
  res.status(501).json({
    status: 501,
    message: 'Endpoint not implemented yet',
  });
};
