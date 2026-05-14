const errorHandler = (err, req, res, next) => {
  console.error('Error:', err);

  if (err.message === 'Validation error') {
    return res.status(400).json({
      message: 'Validation error',
      details: err.details
    });
  }

  if (err.message === 'Unauthorized') {
    return res.status(401).json({ message: 'Unauthorized' });
  }

  if (err.message === 'Not found') {
    return res.status(404).json({ message: 'Resource not found' });
  }

  res.status(err.status || 500).json({
    message: err.message || 'Internal server error'
  });
};

module.exports = { errorHandler };
