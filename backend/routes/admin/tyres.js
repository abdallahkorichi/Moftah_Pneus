'use strict';
const express = require('express');
const router = express.Router();

const {
  getAdminTyres,
  createTyre,
  updateTyre,
  deleteTyre,
  hardDeleteTyre,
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
router.delete('/:id', deleteTyre);           // soft delete (hide)
router.delete('/:id/permanent', hardDeleteTyre); // hard delete (permanent)

module.exports = router;
