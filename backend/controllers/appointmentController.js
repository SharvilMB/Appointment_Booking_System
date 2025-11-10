import asyncHandler from 'express-async-handler';
import Appointment from '../models/Appointment.js';
import User from '../models/User.js';

// @desc    Create new appointment
// @route   POST /api/appointments
// @access  Private
const createAppointment = asyncHandler(async (req, res) => {
  const { providerId, serviceName, date } = req.body;

  if (!providerId || !date) {
    res.status(400);
    throw new Error('Please provide a provider and a date');
  }
  
  // Check if provider exists and is a provider
  const provider = await User.findById(providerId);
  if (!provider || provider.role !== 'provider') {
      res.status(404);
      throw new Error('Provider not found');
  }

  const appointment = new Appointment({
    client: req.user._id, // from protect middleware
    provider: providerId,
    serviceName,
    date,
  });

  const createdAppointment = await appointment.save();
  res.status(201).json(createdAppointment);
});

// @desc    Get logged in user's appointments
// @route   GET /api/appointments/my
// @access  Private (Client)
const getMyAppointments = asyncHandler(async (req, res) => {
  const appointments = await Appointment.find({ client: req.user._id })
    .populate('provider', 'name email')
    .populate('client', 'name email');
  res.json(appointments);
});

// @desc    Get appointments for a provider
// @route   GET /api/appointments/provider
// @access  Private (Provider)
const getProviderAppointments = asyncHandler(async (req, res) => {
  const appointments = await Appointment.find({ provider: req.user._id })
    .populate('client', 'name email')
    .populate('provider', 'name email');
  res.json(appointments);
});


// @desc    Update appointment status
// @route   PUT /api/appointments/:id/status
// @access  Private
const updateAppointmentStatus = asyncHandler(async (req, res) => {
  const { status } = req.body; // 'confirmed' or 'cancelled'

  if (!status) {
    res.status(400)
    throw new Error('Status is required');
  }

  const appointment = await Appointment.findById(req.params.id);

  if (!appointment) {
    res.status(404);
    throw new Error('Appointment not found');
  }
  
  // Only the provider can confirm, or the client can cancel
  const isClient = req.user._id.equals(appointment.client);
  const isProvider = req.user._id.equals(appointment.provider);

  if (!isClient && !isProvider) {
      res.status(401);
      throw new Error('User not authorized to update this appointment');
  }
  
  if (isProvider && status === 'confirmed') {
      appointment.status = 'confirmed';
  } else if (isClient && status === 'cancelled') {
      appointment.status = 'cancelled';
  } else if (isProvider && status === 'cancelled') {
       appointment.status = 'cancelled';
  } else {
      res.status(400);
      throw new Error(`User role not authorized to set status to '${status}'`);
  }

  const updatedAppointment = await appointment.save();
  res.json(updatedAppointment);
});


export { createAppointment, getMyAppointments, getProviderAppointments, updateAppointmentStatus };