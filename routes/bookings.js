import express from 'express';
import taykusService from '../services/taykusService.js';

const router = express.Router();

/**
 * GET /api/bookings/availability
 * Obtiene disponibilidad de canchas
 */
router.post('/availability', async (req, res) => {
  try {
    const { date } = req.body;

    if (!date) {
      return res.status(400).json({ error: 'Date is required' });
    }

    const availability = await taykusService.getAvailability(date);
    res.json(availability);
  } catch (error) {
    res.status(500).json({
      error: 'Error fetching availability',
      details: error.message
    });
  }
});

/**
 * POST /api/bookings/availability/matches
 * Obtiene disponibilidad para crear partidos
 */
router.post('/availability/matches', async (req, res) => {
  try {
    const { date } = req.body;

    if (!date) {
      return res.status(400).json({ error: 'Date is required' });
    }

    const matches = await taykusService.getMatchAvailability(date);
    res.json(matches);
  } catch (error) {
    res.status(500).json({
      error: 'Error fetching match availability',
      details: error.message
    });
  }
});

/**
 * POST /api/bookings/availability/prices
 * Obtiene precios de disponibilidad
 */
router.post('/availability/prices', async (req, res) => {
  try {
    const { date } = req.body;

    if (!date) {
      return res.status(400).json({ error: 'Date is required' });
    }

    const prices = await taykusService.getAvailabilityPrices(date);
    res.json(prices);
  } catch (error) {
    res.status(500).json({
      error: 'Error fetching prices',
      details: error.message
    });
  }
});

/**
 * GET /api/bookings
 * Lista todas las reservas
 */
router.get('/', async (req, res) => {
  try {
    const bookings = await taykusService.getBookings();
    res.json(bookings);
  } catch (error) {
    res.status(500).json({
      error: 'Error fetching bookings',
      details: error.message
    });
  }
});

/**
 * GET /api/bookings/:id
 * Obtiene una reserva específica
 */
router.get('/:id', async (req, res) => {
  try {
    const booking = await taykusService.getBookingById(req.params.id);
    res.json(booking);
  } catch (error) {
    res.status(500).json({
      error: 'Error fetching booking',
      details: error.message
    });
  }
});

/**
 * POST /api/bookings
 * Crea una nueva reserva
 */
router.post('/', async (req, res) => {
  try {
    const booking = await taykusService.createBooking(req.body);
    res.json(booking);
  } catch (error) {
    res.status(500).json({
      error: 'Error creating booking',
      details: error.message
    });
  }
});

/**
 * POST /api/bookings/match
 * Crea un partido
 */
router.post('/match', async (req, res) => {
  try {
    const { resourceId, start, duration } = req.body;
    const match = await taykusService.createMatch(resourceId, start, duration);
    res.json(match);
  } catch (error) {
    res.status(500).json({
      error: 'Error creating match',
      details: error.message
    });
  }
});

/**
 * PUT /api/bookings/:id
 * Actualiza una reserva
 */
router.put('/:id', async (req, res) => {
  try {
    const booking = await taykusService.updateBooking(req.params.id, req.body);
    res.json(booking);
  } catch (error) {
    res.status(500).json({
      error: 'Error updating booking',
      details: error.message
    });
  }
});

/**
 * DELETE /api/bookings/:id
 * Elimina una reserva
 */
router.delete('/:id', async (req, res) => {
  try {
    await taykusService.deleteBooking(req.params.id);
    res.json({ message: 'Booking deleted successfully' });
  } catch (error) {
    res.status(500).json({
      error: 'Error deleting booking',
      details: error.message
    });
  }
});

export default router;
