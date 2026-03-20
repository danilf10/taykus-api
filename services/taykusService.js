import axios from 'axios';
import https from 'https';
import dotenv from 'dotenv';

dotenv.config();

const TAYKUS_API_URL = process.env.TAYKUS_API_URL;
const TAYKUS_API_KEY = process.env.TAYKUS_API_KEY;
const TAYKUS_CLUB_ID = process.env.TAYKUS_CLUB_ID;

// Cliente axios configurado para Taykus
const taykusClient = axios.create({
  baseURL: TAYKUS_API_URL,
  headers: {
    'accept': 'application/json',
    'content-type': 'application/*+json',
    'x-api-key': TAYKUS_API_KEY
  },
  httpsAgent: new https.Agent({
    rejectUnauthorized: false // Para el demo con certificado self-signed
  })
});

class TaykusService {
  /**
   * Obtiene disponibilidad de canchas para una fecha
   */
  async getAvailability(date) {
    try {
      const response = await taykusClient.post('/Bookings/padel/availability', {
        date: date,
        clubId: TAYKUS_CLUB_ID,
        includeCancelledAndFinishedMatches: false
      });
      return response.data;
    } catch (error) {
      console.error('Error getting availability:', error.response?.data || error.message);
      throw error;
    }
  }

  /**
   * Obtiene disponibilidad para crear partidos (matches)
   */
  async getMatchAvailability(date) {
    try {
      const response = await taykusClient.post('/Bookings/padel/availability/matches', {
        date: date,
        clubId: TAYKUS_CLUB_ID,
        includeCancelledAndFinishedMatches: false
      });
      return response.data;
    } catch (error) {
      console.error('Error getting match availability:', error.response?.data || error.message);
      throw error;
    }
  }

  /**
   * Obtiene precios de disponibilidad para una fecha
   */
  async getAvailabilityPrices(date) {
    try {
      const response = await taykusClient.post('/Bookings/padel/availability/prices', {
        date: date,
        clubId: TAYKUS_CLUB_ID
      });
      return response.data;
    } catch (error) {
      console.error('Error getting availability prices:', error.response?.data || error.message);
      throw error;
    }
  }

  /**
   * Obtiene todas las reservas
   */
  async getBookings(startDate = null, endDate = null) {
    try {
      const start = startDate || new Date().toISOString().split('.')[0];
      const end = endDate || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('.')[0]; // 30 días

      const response = await taykusClient.post('/Bookings/padel', {
        clubId: TAYKUS_CLUB_ID,
        startDate: start,
        endDate: end
      });
      return response.data;
    } catch (error) {
      console.error('Error getting bookings:', error.response?.data || error.message);
      throw error;
    }
  }

  /**
   * Obtiene una reserva específica por ID
   */
  async getBookingById(id) {
    try {
      const response = await taykusClient.get(`/Bookings/padel/${id}`);
      return response.data;
    } catch (error) {
      console.error('Error getting booking:', error.response?.data || error.message);
      throw error;
    }
  }

  /**
   * Crea una nueva reserva
   */
  async createBooking(bookingData) {
    try {
      const response = await taykusClient.post('/Bookings/padel', bookingData);
      return response.data;
    } catch (error) {
      console.error('Error creating booking:', error.response?.data || error.message);
      throw error;
    }
  }

  /**
   * Crea un partido/reserva
   * @param {string} courtId - ID de la pista (18, 19, 24, 25)
   * @param {string} startTime - Fecha y hora de inicio (YYYY-MM-DDTHH:mm:ss)
   * @param {number} duration - Duración en minutos (60, 90, 120)
   */
  async createMatch(courtId, startTime, duration = 90) {
    try {
      const response = await taykusClient.post('/Bookings/padel/match', {
        clubId: TAYKUS_CLUB_ID,
        resourceId: courtId,
        start: startTime,
        duration: duration,
        attributes: {
          type: 0,    // Indoor
          size: 0,    // Double
          wall: 1     // Cristal
        }
      });
      return response.data;
    } catch (error) {
      console.error('Error creating match:', error.response?.data || error.message);
      throw error;
    }
  }

  /**
   * Actualiza una reserva
   */
  async updateBooking(id, bookingData) {
    try {
      const response = await taykusClient.put(`/Bookings/padel/${id}`, bookingData);
      return response.data;
    } catch (error) {
      console.error('Error updating booking:', error.response?.data || error.message);
      throw error;
    }
  }

  /**
   * Elimina una reserva
   */
  async deleteBooking(id) {
    try {
      const response = await taykusClient.delete(`/Bookings/padel/${id}`);
      return response.data;
    } catch (error) {
      console.error('Error deleting booking:', error.response?.data || error.message);
      throw error;
    }
  }
}

export default new TaykusService();
