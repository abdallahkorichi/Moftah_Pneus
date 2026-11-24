'use strict';
const express = require('express');
const router = express.Router();

const {
  getAdminTyres,
  createTyre,
  updateTyre,
  deleteTyre,
} = require('../../controllers/tyreController');
const validate = require('../../middleware/validate');
const {
  createTyreRules,
  updateTyreRules,
  tyreQueryRules,
} = require('../../validators/tyre');

router.get('/', tyreQueryRules, validate, getAdminTyres);
router.post('/', createTyreRules, validate, createTyre);
router.patch('/:id', updateTyreRules, validate, updateTyre);
router.delete('/:id', deleteTyre);

module.exports = router;
