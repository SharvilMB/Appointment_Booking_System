import express from 'express';
import {
  createAppointment,
  getMyAppointments,
  getProviderAppointments,
  updateAppointmentStatus,
} from '../controllers/appointmentController.js';
import { protect, isProvider } from '../middleware/authMiddleware.js';

const router = express.Router();

// Helper function names in controller
// Move these declarations to the top, before they are used
const getMySchedules = (req, res, next) => {
  req.isProviderRequest = false;
  getMyAppointments(req, res, next);
}

const getProviderSchedules = (req, res, next) => {
  req.isProviderRequest = true;
  getProviderAppointments(req, res, next);
}

// @desc    Create a new appointment
// @route   POST /api/appointments
// @access  Private (Client)
router.post('/', protect, createAppointment);

// @desc    Get logged in user's appointments (for clients)
// @route   GET /api/appointments/my
// @access  Private (Client)
router.get('/my', protect, getMySchedules);

// @desc    Get provider's appointments (for providers)
// @route   GET /api/appointments/provider
// @access  Private (Provider)
router.get('/provider', protect, isProvider, getProviderSchedules);

// @desc    Update appointment status (e.G. 'confirm' or 'cancel')
// @route   PUT /api/appointments/:id/status
// @access  Private
router.put('/:id/status', protect, updateAppointmentStatus);


// Helper function names in controller
/* We moved these to the top!
const getMySchedules = (req, res, next) => {
...
}

const getProviderSchedules = (req, res, next) => {
...
}
*/

export default router;