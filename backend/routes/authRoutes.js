import express from 'express';
import { registerUser, loginUser, getProviders } from '../controllers/authController.js';
const router = express.Router();

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
router.post('/register', registerUser);

// @desc    Auth user & get token
// @route   POST /api/auth/login
// @access  Public
router.post('/login', loginUser);

// @desc    Get all users with role 'provider'
// @route   GET /api/auth/providers
// @access  Public (or protected, depending on your needs)
router.get('/providers', getProviders);


export default router;