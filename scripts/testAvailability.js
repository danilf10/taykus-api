import axios from 'axios';
import https from 'https';
import dotenv from 'dotenv';

dotenv.config();

const TAYKUS_API_URL = 'https://taykusdemo.com:2083/api';
const TAYKUS_API_KEY = 'r5k4dsXKvsFDVJQ0aHbNCsG4PEfadNHo';
const TAYKUS_CLUB_ID = 'analiticamente_1773156064_taykus_928';

const taykusClient = axios.create({
  baseURL: TAYKUS_API_URL,
  headers: {
    'accept': 'application/json',
    'content-type': 'application/json',
    'x-api-key': TAYKUS_API_KEY
  },
  httpsAgent: new https.Agent({
    rejectUnauthorized: false
  }),
  timeout: 15000
});

// Fecha de mañana (sin Z, hora local como dice la doc)
const tomorrow = new Date();
tomorrow.setDate(tomorrow.getDate() + 1);
tomorrow.setHours(10, 0, 0, 0);
const dateStr = tomorrow.toISOString().split('.')[0]; // Sin Z

async function testAvailability() {
  console.log('='.repeat(60));
  console.log('TEST: /api/Bookings/padel/availability');
  console.log('='.repeat(60));
  console.log(`Fecha: ${dateStr}`);
  console.log(`Club ID: ${TAYKUS_CLUB_ID}`);
  console.log('');

  try {
    const response = await taykusClient.post('/Bookings/padel/availability', {
      date: dateStr,
      includeCancelledAndFinishedMatches: false,
      clubId: TAYKUS_CLUB_ID
    });

    console.log('✅ RESPUESTA EXITOSA');
    console.log('-'.repeat(60));
    console.log(JSON.stringify(response.data, null, 2));

    // Analizar respuesta
    if (Array.isArray(response.data) && response.data.length > 0) {
      console.log('\n📊 ANÁLISIS:');
      console.log('-'.repeat(60));

      response.data.forEach((item, index) => {
        console.log(`\n[${index + 1}] Club: ${item.clubName || item.clubId}`);

        if (item.availabilitySlots && item.availabilitySlots.length > 0) {
          console.log(`    Horarios disponibles: ${item.availabilitySlots.join(', ')}`);
        }

        if (item.resourceAvailabilityDurations) {
          console.log('    Pistas:');
          item.resourceAvailabilityDurations.forEach(court => {
            console.log(`      - ${court.name}: duraciones ${court.durations?.join(', ')} min`);
          });
        }

        if (item.courtAttributes) {
          const typeMap = { 0: 'Indoor', 1: 'Outdoor', 2: 'Covered' };
          const sizeMap = { 0: 'Doble', 1: 'Individual' };
          const wallMap = { 0: 'Muro', 1: 'Cristal', 2: 'Panorámica' };

          console.log(`    Tipo: ${typeMap[item.courtAttributes.type] || item.courtAttributes.type}`);
          console.log(`    Tamaño: ${sizeMap[item.courtAttributes.size] || item.courtAttributes.size}`);
          console.log(`    Pared: ${wallMap[item.courtAttributes.wall] || item.courtAttributes.wall}`);
        }
      });
    } else {
      console.log('\n⚠️ La respuesta está vacía o no hay disponibilidad');
    }

  } catch (error) {
    console.log('❌ ERROR');
    console.log('-'.repeat(60));
    console.log('Status:', error.response?.status);
    console.log('Error:', error.response?.data || error.message);
  }
}

testAvailability();
