export const getCurrentUserController = (req, res) => {
  const { _id, name, email, avatarUrl, savedArticles, createdAt, updatedAt } = req.user;

  res.status(200).json({
    status: 200,
    message: 'Successfully fetched current user',
    data: { _id, name, email, avatarUrl, savedArticles, createdAt, updatedAt },
  });
};
