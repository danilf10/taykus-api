import express from 'express';
import aiService from '../services/openaiService.js'; // Usando OpenAI GPT-4
import taykusService from '../services/taykusService.js';

const router = express.Router();

/**
 * POST /api/chat
 * Procesa un mensaje del usuario y ejecuta la acción correspondiente
 */
router.post('/', async (req, res) => {
  try {
    const { message, conversationHistory = [] } = req.body;

    if (!message) {
      return res.status(400).json({ error: 'Message is required' });
    }

    // 1. Procesar mensaje con IA para extraer intención
    const aiResponse = await aiService.processUserMessage(message, conversationHistory);

    const { intent, parameters } = aiResponse;
    let result = null;
    let finalResponse = aiResponse.response;

    // 2. Ejecutar la acción según la intención
    try {
      switch(intent) {
        case 'check_availability':
          if (parameters.date) {
            // Obtener slots disponibles
            result = await taykusService.getAvailability(parameters.date);
            finalResponse = await aiService.generateResponse('check_availability', result, message);
          }
          break;

        case 'get_prices':
          if (parameters.date) {
            result = await taykusService.getAvailabilityPrices(parameters.date);
            finalResponse = await aiService.generateResponse('get_prices', result, message);
          } else {
            // Si no hay fecha, usar la de mañana
            const tomorrow = new Date();
            tomorrow.setDate(tomorrow.getDate() + 1);
            tomorrow.setHours(10, 0, 0, 0);
            const dateStr = tomorrow.toISOString().split('.')[0]; // YYYY-MM-DDTHH:mm:ss
            result = await taykusService.getAvailabilityPrices(dateStr);
            finalResponse = await aiService.generateResponse('get_prices', result, message);
          }
          break;

        case 'list_bookings':
          result = await taykusService.getBookings();
          finalResponse = await aiService.generateResponse('list_bookings', result, message);
          break;

        case 'create_booking':
          if (parameters.date && parameters.courtId) {
            const duration = parameters.duration || 90; // Por defecto 90 minutos
            result = await taykusService.createMatch(
              parameters.courtId,
              parameters.date,
              duration
            );
            finalResponse = await aiService.generateResponse('create_booking', result, message);
          } else {
            finalResponse = 'Para crear una reserva necesito saber: la pista que deseas (1, 2, 3 o 4), la fecha y hora, y la duración (60, 90 o 120 minutos). ¿Podrías darme esa información?';
          }
          break;

        case 'cancel_booking':
          if (parameters.bookingId) {
            result = await taykusService.deleteBooking(parameters.bookingId);
            finalResponse = await aiService.generateResponse('cancel_booking', result, message);
          }
          break;

        case 'general_question':
          // Ya tenemos la respuesta del AI
          break;

        default:
          finalResponse = 'No estoy seguro de cómo ayudarte con eso. ¿Puedes reformular tu pregunta?';
      }
    } catch (apiError) {
      console.error('Error calling Taykus API:', apiError);
      finalResponse = 'Lo siento, hubo un problema al conectar con el sistema de reservas. Por favor, intenta de nuevo más tarde.';
    }

    // 3. Devolver respuesta
    res.json({
      intent,
      parameters,
      response: finalResponse,
      data: result
    });

  } catch (error) {
    console.error('Error in chat endpoint:', error);
    res.status(500).json({
      error: 'Error processing message',
      details: error.message,
      response: 'Lo siento, hubo un error procesando tu mensaje. Por favor, intenta de nuevo.'
    });
  }
});

export default router;
