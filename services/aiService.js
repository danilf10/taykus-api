import Anthropic from '@anthropic-ai/sdk';
import dotenv from 'dotenv';

dotenv.config();

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

class AIService {
  /**
   * Procesa el mensaje del usuario y determina la intención
   */
  async processUserMessage(message, conversationHistory = []) {
    const systemPrompt = `Eres un asistente virtual para un club de pádel. Tu trabajo es ayudar a los usuarios a:
1. Consultar disponibilidad de canchas
2. Hacer reservas de canchas
3. Cancelar reservas
4. Ver sus reservas existentes
5. Obtener información sobre precios

Debes extraer la información relevante del mensaje del usuario y responder en formato JSON con la siguiente estructura:
{
  "intent": "check_availability" | "create_booking" | "cancel_booking" | "list_bookings" | "get_prices" | "general_question",
  "parameters": {
    "date": "YYYY-MM-DDTHH:mm" (si el usuario menciona una fecha/hora),
    "bookingId": "string" (si el usuario menciona un ID de reserva),
    "players": number (número de jugadores si lo menciona)
  },
  "response": "Respuesta amigable al usuario explicando qué vas a hacer"
}

Si el usuario hace una pregunta general, responde de manera amigable.
Si falta información necesaria, pregúntala en el campo "response".

Ejemplos:
- "Quiero jugar mañana a las 10" -> intent: "check_availability", date: mañana a las 10:00
- "Cancela mi reserva" -> intent: "cancel_booking", pero pide el ID en response
- "Cuánto cuesta jugar?" -> intent: "get_prices"`;

    try {
      const response = await anthropic.messages.create({
        model: 'claude-sonnet-4-5-20250929',
        max_tokens: 1024,
        system: systemPrompt,
        messages: [
          ...conversationHistory,
          {
            role: 'user',
            content: message
          }
        ]
      });

      const content = response.content[0].text;

      // Intentar parsear como JSON
      try {
        return JSON.parse(content);
      } catch {
        // Si no es JSON válido, crear una respuesta genérica
        return {
          intent: 'general_question',
          parameters: {},
          response: content
        };
      }
    } catch (error) {
      console.error('Error processing with AI:', error);
      throw error;
    }
  }

  /**
   * Genera una respuesta amigable basada en los datos de Taykus
   */
  async generateResponse(intent, data, userMessage) {
    const systemPrompt = `Eres un asistente virtual amigable para un club de pádel.
Genera una respuesta natural y conversacional basada en los datos proporcionados.
Responde en español de manera clara y concisa.`;

    try {
      let prompt = '';

      switch(intent) {
        case 'check_availability':
          prompt = `El usuario preguntó: "${userMessage}"\n\nDisponibilidad encontrada:\n${JSON.stringify(data, null, 2)}\n\nGenera una respuesta amigable mostrando las opciones disponibles.`;
          break;
        case 'get_prices':
          prompt = `El usuario preguntó sobre precios: "${userMessage}"\n\nPrecios:\n${JSON.stringify(data, null, 2)}\n\nGenera una respuesta clara sobre los precios.`;
          break;
        case 'list_bookings':
          prompt = `El usuario quiere ver sus reservas: "${userMessage}"\n\nReservas:\n${JSON.stringify(data, null, 2)}\n\nMuestra las reservas de manera organizada.`;
          break;
        case 'create_booking':
          prompt = `Se creó la reserva: "${userMessage}"\n\nDatos de la reserva:\n${JSON.stringify(data, null, 2)}\n\nConfirma la reserva de manera amigable.`;
          break;
        case 'cancel_booking':
          prompt = `Se canceló la reserva: "${userMessage}"\n\nConfirma la cancelación.`;
          break;
        default:
          return data;
      }

      const response = await anthropic.messages.create({
        model: 'claude-sonnet-4-5-20250929',
        max_tokens: 1024,
        system: systemPrompt,
        messages: [
          {
            role: 'user',
            content: prompt
          }
        ]
      });

      return response.content[0].text;
    } catch (error) {
      console.error('Error generating response:', error);
      return 'Lo siento, hubo un error procesando tu solicitud.';
    }
  }
}

export default new AIService();
