import express from 'express';
import taykusService from '../services/taykusService.js';

const router = express.Router();

/**
 * GET /api/availability/tomorrow
 * Devuelve la disponibilidad del día siguiente formateada para WhatsApp
 */
router.get('/tomorrow', async (req, res) => {
  try {
    // Fecha de mañana
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const year = tomorrow.getFullYear();
    const month = String(tomorrow.getMonth() + 1).padStart(2, '0');
    const day = String(tomorrow.getDate()).padStart(2, '0');
    const dateStr = `${year}-${month}-${day}`;

    // Horas a consultar
    const hours = ['09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00', '20:00'];

    const results = [];

    for (const hour of hours) {
      try {
        const data = await taykusService.getAvailabilityPrices(`${dateStr}T${hour}`);

        if (data && data.length > 0) {
          results.push({
            hour,
            courts: data.length,
            names: data.map(p => p.name),
            prices: data[0]?.pricesByDurations || []
          });
        }
      } catch (err) {
        // Si falla una hora, continuar con las demás
        console.log(`Error consultando ${hour}:`, err.message);
      }
    }

    // Generar mensaje para WhatsApp
    const dateFormatted = `${day}/${month}`;
    let message = `🎾 *Pistas disponibles mañana ${dateFormatted}*\n\n`;

    if (results.length === 0) {
      message += '❌ No hay pistas disponibles';
    } else {
      results.forEach(slot => {
        message += `⏰ ${slot.hour} → ${slot.courts} pistas (${slot.names.join(', ')})\n`;
      });

      // Añadir precio mínimo si existe
      if (results[0]?.prices?.length > 0) {
        const minPrice = results[0].prices[0].price;
        message += `\n💰 Desde ${minPrice}`;
      }
    }

    res.json({
      success: true,
      date: dateStr,
      slots: results,
      totalHours: results.length,
      message
    });

  } catch (error) {
    console.error('Error getting tomorrow availability:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * GET /api/availability/date/:date
 * Devuelve la disponibilidad de una fecha específica (formato: YYYY-MM-DD)
 */
router.get('/date/:date', async (req, res) => {
  try {
    const dateStr = req.params.date;
    const hours = ['09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00', '20:00'];

    const results = [];

    for (const hour of hours) {
      try {
        const data = await taykusService.getAvailabilityPrices(`${dateStr}T${hour}`);

        if (data && data.length > 0) {
          results.push({
            hour,
            courts: data.length,
            names: data.map(p => p.name),
            prices: data[0]?.pricesByDurations || []
          });
        }
      } catch (err) {
        console.log(`Error consultando ${hour}:`, err.message);
      }
    }

    const [year, month, day] = dateStr.split('-');
    const dateFormatted = `${day}/${month}`;
    let message = `🎾 *Pistas disponibles ${dateFormatted}*\n\n`;

    if (results.length === 0) {
      message += '❌ No hay pistas disponibles';
    } else {
      results.forEach(slot => {
        message += `⏰ ${slot.hour} → ${slot.courts} pistas (${slot.names.join(', ')})\n`;
      });

      if (results[0]?.prices?.length > 0) {
        const minPrice = results[0].prices[0].price;
        message += `\n💰 Desde ${minPrice}`;
      }
    }

    res.json({
      success: true,
      date: dateStr,
      slots: results,
      totalHours: results.length,
      message
    });

  } catch (error) {
    console.error('Error getting availability:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

export default router;
