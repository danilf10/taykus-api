import OpenAI from 'openai';
import dotenv from 'dotenv';

dotenv.config();

// Solo inicializar OpenAI si hay API key
let openai = null;
if (process.env.OPENAI_API_KEY) {
  openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
  });
}

class OpenAIService {
  /**
   * Procesa el mensaje del usuario y determina la intención
   */
  async processUserMessage(message, conversationHistory = []) {
    const now = new Date();
    const currentDate = now.toISOString().split('T')[0]; // YYYY-MM-DD
    const currentTime = now.toTimeString().split(' ')[0].substring(0, 5); // HH:mm

    const systemPrompt = `Eres un asistente virtual para un club de pádel. Fecha y hora actual: ${currentDate} ${currentTime}

Tu trabajo es ayudar a los usuarios a:
1. Consultar disponibilidad de canchas
2. Hacer reservas de canchas
3. Cancelar reservas
4. Ver sus reservas existentes
5. Obtener información sobre precios

PISTAS DISPONIBLES:
- Pista 1 (ID: 18)
- Pista 2 (ID: 19)
- Pista 3 (ID: 24)
- Pista 4 (ID: 25)

DURACIONES: 60, 90 o 120 minutos

Debes extraer la información relevante del mensaje del usuario y responder en formato JSON con la siguiente estructura:
{
  "intent": "check_availability" | "create_booking" | "cancel_booking" | "list_bookings" | "get_prices" | "general_question",
  "parameters": {
    "date": "YYYY-MM-DDTHH:mm:ss" (fecha/hora completa con segundos),
    "courtId": number (ID de la pista: 18, 19, 24 o 25),
    "duration": number (60, 90 o 120 minutos),
    "bookingId": "string" (ID de reserva para cancelar)
  },
  "response": "Respuesta amigable al usuario explicando qué vas a hacer"
}

Si el usuario hace una pregunta general, responde de manera amigable.
Si falta información necesaria, pregúntala en el campo "response".

Ejemplos (asumiendo que hoy es ${currentDate}):
- "Quiero ver disponibilidad mañana a las 10" -> intent: "check_availability", date: mañana T10:00:00
- "Reserva la pista 1 mañana a las 10 por 90 minutos" -> intent: "create_booking", courtId: 18, date: mañana T10:00:00, duration: 90
- "Quiero reservar para hoy a las 18:00" -> intent: "create_booking", pero pide qué pista y duración en response
- "Cancela mi reserva fab04a67..." -> intent: "cancel_booking", bookingId: "fab04a67..."
- "Ver mis reservas" -> intent: "list_bookings"
- "Cuánto cuesta?" -> intent: "get_prices"

IMPORTANTE:
- Responde SOLO con el JSON, sin texto adicional
- Calcula correctamente las fechas relativas (hoy, mañana, pasado mañana) basándote en la fecha actual
- Para "get_prices" no es necesario incluir fecha en parameters`;

    try {
      if (!openai) {
        return {
          intent: 'general_question',
          parameters: {},
          response: 'El servicio de chat no está disponible. Usa el endpoint /api/availability/tomorrow para ver disponibilidad.'
        };
      }

      const messages = [
        { role: 'system', content: systemPrompt },
        ...conversationHistory.map(msg => ({
          role: msg.role,
          content: msg.content
        })),
        { role: 'user', content: message }
      ];

      const response = await openai.chat.completions.create({
        model: 'gpt-4o',
        messages: messages,
        response_format: { type: 'json_object' },
        temperature: 0.7,
      });

      const content = response.choices[0].message.content;
      return JSON.parse(content);
    } catch (error) {
      console.error('Error processing with OpenAI:', error);
      throw error;
    }
  }

  /**
   * Genera una respuesta amigable basada en los datos de Taykus
   */
  async generateResponse(intent, data, userMessage) {
    if (!openai) {
      return JSON.stringify(data);
    }

    const systemPrompt = `Eres un asistente virtual amigable para un club de pádel.
Genera una respuesta natural y conversacional basada en los datos proporcionados.
Responde en español de manera clara y concisa.`;

    try {
      let prompt = '';

      switch(intent) {
        case 'check_availability':
          prompt = `El usuario preguntó: "${userMessage}"\n\nPistas disponibles:\n${JSON.stringify(data, null, 2)}\n\nGenera una respuesta amigable y clara mostrando:\n1. Las pistas que están disponibles (nombre de cada pista)\n2. Los precios según duración (60, 90 o 120 minutos)\n3. Una invitación a reservar\n\nSi hay pistas disponibles, preséntalo de manera entusiasta. Si no hay datos, explica amablemente que no hay disponibilidad en ese horario y ofrece ayuda para buscar otro horario.`;
          break;
        case 'get_prices':
          prompt = `El usuario preguntó sobre precios: "${userMessage}"\n\nPrecios:\n${JSON.stringify(data, null, 2)}\n\nGenera una respuesta clara sobre los precios.`;
          break;
        case 'list_bookings':
          prompt = `El usuario quiere ver sus reservas: "${userMessage}"\n\nReservas:\n${JSON.stringify(data, null, 2)}\n\nMuestra las reservas de manera organizada.`;
          break;
        case 'create_booking':
          prompt = `Se creó la reserva exitosamente: "${userMessage}"\n\nDatos de la reserva:\n${JSON.stringify(data, null, 2)}\n\nGenera una respuesta entusiasta confirmando la reserva. DEBE incluir:\n1. ✅ Confirmación de que se creó exitosamente\n2. 📅 Fecha y hora (start y end)\n3. 🎾 Cancha/pista reservada\n4. ⏱️ Duración\n5. 🔗 URL para compartir (sharingUrl)\n6. 🆔 ID de la reserva (por si necesita cancelar)\n7. 👥 Número de jugadores (currentNumOfPlayers/maxNumOfPlayers)\n\nHaz que sea clara, organizada y fácil de leer.`;
          break;
        case 'cancel_booking':
          prompt = `Se canceló la reserva: "${userMessage}"\n\nConfirma la cancelación.`;
          break;
        default:
          return data;
      }

      const response = await openai.chat.completions.create({
        model: 'gpt-4o',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: prompt }
        ],
        temperature: 0.7,
      });

      return response.choices[0].message.content;
    } catch (error) {
      console.error('Error generating response:', error);
      return 'Lo siento, hubo un error procesando tu solicitud.';
    }
  }
}

export default new OpenAIService();
