'use strict';
const express = require('express');
const router = express.Router();

const {
  listUsers,
  createUser,
  updateUser,
  updateUserStatus,
  deleteUser,
} = require('../../controllers/userController');
const authorize = require('../../middleware/authorize');
const validate = require('../../middleware/validate');
const {
  createUserRules,
  updateUserRules,
  updateStatusRules,
} = require('../../validators/user');

// Enforce owner-only authorization for the entire router
router.use(authorize('owner'));

router.get('/', listUsers);
router.post('/', createUserRules, validate, createUser);
router.patch('/:id', updateUserRules, validate, updateUser);
router.patch('/:id/status', updateStatusRules, validate, updateUserStatus);
router.delete('/:id', deleteUser);

module.exports = router;
