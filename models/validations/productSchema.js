const Joi = require('joi')

const productSchema = Joi.object({
  title: Joi.string().trim().min(2).max(50).required(),
  description: Joi.string().trim().min(2).max(200).required(),
  price: Joi.number().required(),
  stock: Joi.number().required(),
  categoryId: Joi.string().required(),
}).options({ stripUnknown: true })

module.exports = productSchema
