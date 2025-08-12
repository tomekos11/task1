const Joi = require('joi');

const itemSchema = Joi.object({
  name: Joi.string().min(3).max(100).required(),
  category: Joi.string().min(3).max(50).required(),
  price: Joi.number().min(0).required()
});

const itemsFilterSchema = Joi.object({
  perPage: Joi.number().integer().min(1).optional(),
  q: Joi.string().trim().min(1).max(100).optional(),
  page: Joi.number().integer().min(1).optional().default(1),
});

function validateItem(req, res, next) {
  const { error } = itemSchema.validate(req.body);
  if (error) {
    return res.status(400).json({ error: error.details[0].message });
  }
  next();
}

function validateFilterQuery(req, res, next) {
  const { error, value } = itemsFilterSchema.validate(req.query, { convert: true });

  if (error) {
    return res.status(400).json({ error: error.details.map(d => d.message) });
  }

  // Nadpisujemy req.query zwalidowanymi/przekonwertowanymi danymi
  req.query = value;
  next();
};

module.exports = {
  validateItem,
  validateFilterQuery,
}