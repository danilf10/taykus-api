import axios from 'axios';
import https from 'https';
import dotenv from 'dotenv';

dotenv.config();

const TAYKUS_API_URL = process.env.TAYKUS_API_URL || 'https://taykusdemo.com:2083/api';
const TAYKUS_API_KEY = process.env.TAYKUS_API_KEY || 'r5k4dsXKvsFDVJQ0aHbNCsG4PEfadNHo';
const TAYKUS_CLUB_ID = process.env.TAYKUS_CLUB_ID || 'analiticamente_1773156064_taykus_928';

const taykusClient = axios.create({
  baseURL: TAYKUS_API_URL,
  headers: {
    'accept': 'application/json',
    'content-type': 'application/*+json',
    'x-api-key': TAYKUS_API_KEY
  },
  httpsAgent: new https.Agent({
    rejectUnauthorized: false
  }),
  timeout: 15000
});

// Fecha de mañana para las pruebas
const tomorrow = new Date();
tomorrow.setDate(tomorrow.getDate() + 1);
const tomorrowStr = tomorrow.toISOString().split('.')[0];

// Endpoints a probar
const endpointsToTest = [
  // === BOOKINGS (conocidos) ===
  { method: 'POST', path: '/Bookings/padel/availability/prices', name: 'Precios y Disponibilidad', body: { date: tomorrowStr, clubId: TAYKUS_CLUB_ID } },
  { method: 'POST', path: '/Bookings/padel/availability', name: 'Disponibilidad General', body: { date: tomorrowStr, clubId: TAYKUS_CLUB_ID } },
  { method: 'POST', path: '/Bookings/padel/availability/matches', name: 'Disponibilidad Matches', body: { date: tomorrowStr, clubId: TAYKUS_CLUB_ID } },
  { method: 'POST', path: '/Bookings/padel', name: 'Listar Reservas', body: { clubId: TAYKUS_CLUB_ID, startDate: tomorrowStr, endDate: tomorrowStr } },

  // === CLUBS ===
  { method: 'GET', path: '/Clubs', name: 'Listar Clubs' },
  { method: 'GET', path: `/Clubs/${TAYKUS_CLUB_ID}`, name: 'Obtener Club por ID' },
  { method: 'POST', path: '/Clubs', name: 'Clubs POST', body: {} },

  // === RESOURCES (Pistas) ===
  { method: 'GET', path: '/Resources', name: 'Listar Resources' },
  { method: 'GET', path: `/Resources/club/${TAYKUS_CLUB_ID}`, name: 'Resources del Club' },
  { method: 'POST', path: '/Resources', name: 'Resources POST', body: { clubId: TAYKUS_CLUB_ID } },

  // === COURTS ===
  { method: 'GET', path: '/Courts', name: 'Listar Courts' },
  { method: 'GET', path: `/Courts/${TAYKUS_CLUB_ID}`, name: 'Courts del Club' },
  { method: 'POST', path: '/Courts', name: 'Courts POST', body: { clubId: TAYKUS_CLUB_ID } },

  // === MATCHES ===
  { method: 'GET', path: '/Matches', name: 'Listar Matches' },
  { method: 'POST', path: '/Matches', name: 'Matches POST', body: { clubId: TAYKUS_CLUB_ID } },
  { method: 'GET', path: `/Matches/club/${TAYKUS_CLUB_ID}`, name: 'Matches del Club' },

  // === PLAYERS ===
  { method: 'GET', path: '/Players', name: 'Listar Players' },
  { method: 'POST', path: '/Players', name: 'Players POST', body: { clubId: TAYKUS_CLUB_ID } },
  { method: 'GET', path: `/Players/club/${TAYKUS_CLUB_ID}`, name: 'Players del Club' },

  // === USERS ===
  { method: 'GET', path: '/Users', name: 'Listar Users' },
  { method: 'GET', path: '/Users/me', name: 'Usuario Actual' },
  { method: 'GET', path: '/Account', name: 'Account' },

  // === SCHEDULES ===
  { method: 'GET', path: '/Schedules', name: 'Listar Schedules' },
  { method: 'GET', path: `/Schedules/${TAYKUS_CLUB_ID}`, name: 'Schedules del Club' },
  { method: 'POST', path: '/Schedules', name: 'Schedules POST', body: { clubId: TAYKUS_CLUB_ID } },

  // === PRICES ===
  { method: 'GET', path: '/Prices', name: 'Listar Prices' },
  { method: 'GET', path: `/Prices/${TAYKUS_CLUB_ID}`, name: 'Prices del Club' },

  // === NOTIFICATIONS ===
  { method: 'GET', path: '/Notifications', name: 'Listar Notifications' },
  { method: 'POST', path: '/Notifications', name: 'Notifications POST', body: { clubId: TAYKUS_CLUB_ID } },

  // === WEBHOOKS ===
  { method: 'GET', path: '/Webhooks', name: 'Listar Webhooks' },
  { method: 'POST', path: '/Webhooks', name: 'Webhooks POST', body: { clubId: TAYKUS_CLUB_ID } },

  // === CONFIG ===
  { method: 'GET', path: '/Configuration', name: 'Configuration' },
  { method: 'GET', path: '/Settings', name: 'Settings' },

  // === SWAGGER ===
  { method: 'GET', path: '/', name: 'API Root', isRoot: true },
];

async function testEndpoint(endpoint) {
  try {
    let response;
    const url = endpoint.isRoot ? '' : endpoint.path;

    if (endpoint.method === 'GET') {
      response = await taykusClient.get(url);
    } else {
      response = await taykusClient.post(url, endpoint.body || {});
    }

    return {
      ...endpoint,
      status: response.status,
      success: true,
      dataType: Array.isArray(response.data) ? `Array[${response.data.length}]` : typeof response.data,
      data: response.data
    };
  } catch (error) {
    return {
      ...endpoint,
      status: error.response?.status || 'ERROR',
      success: false,
      error: error.response?.data?.message || error.response?.data?.title || error.response?.statusText || error.message
    };
  }
}

async function exploreApi() {
  console.log('='.repeat(80));
  console.log('  EXPLORADOR DE API TAYKUS');
  console.log('='.repeat(80));
  console.log(`  API URL:  ${TAYKUS_API_URL}`);
  console.log(`  Club ID:  ${TAYKUS_CLUB_ID}`);
  console.log(`  Fecha:    ${tomorrowStr}`);
  console.log('='.repeat(80));
  console.log('');

  const results = {
    working: [],
    forbidden: [],
    notFound: [],
    errors: []
  };

  for (const endpoint of endpointsToTest) {
    process.stdout.write(`  ${endpoint.method.padEnd(5)} ${endpoint.path.padEnd(45)} `);
    const result = await testEndpoint(endpoint);

    if (result.success) {
      console.log(`✅ ${result.status} - ${result.dataType}`);
      results.working.push(result);
    } else if (result.status === 403) {
      console.log(`🔒 403 Forbidden`);
      results.forbidden.push(result);
    } else if (result.status === 404) {
      console.log(`❌ 404 Not Found`);
      results.notFound.push(result);
    } else {
      console.log(`⚠️  ${result.status} - ${result.error}`);
      results.errors.push(result);
    }
  }

  // Resumen
  console.log('\n');
  console.log('='.repeat(80));
  console.log('  RESUMEN');
  console.log('='.repeat(80));

  console.log('\n✅ ENDPOINTS FUNCIONALES:');
  console.log('-'.repeat(60));
  if (results.working.length === 0) {
    console.log('  Ninguno encontrado');
  } else {
    for (const ep of results.working) {
      console.log(`\n  ${ep.method} ${ep.path}`);
      console.log(`  Nombre: ${ep.name}`);
      console.log(`  Tipo respuesta: ${ep.dataType}`);

      // Mostrar muestra de datos
      const sample = JSON.stringify(ep.data, null, 2);
      if (sample.length > 500) {
        console.log(`  Datos (primeros 500 chars):\n${sample.substring(0, 500)}...`);
      } else {
        console.log(`  Datos:\n${sample}`);
      }
    }
  }

  console.log('\n\n🔒 ENDPOINTS PROHIBIDOS (403 - pueden requerir permisos especiales):');
  console.log('-'.repeat(60));
  for (const ep of results.forbidden) {
    console.log(`  ${ep.method.padEnd(5)} ${ep.path}`);
  }

  console.log('\n\n⚠️  ENDPOINTS CON OTROS ERRORES:');
  console.log('-'.repeat(60));
  for (const ep of results.errors) {
    console.log(`  ${ep.method.padEnd(5)} ${ep.path} -> ${ep.status}: ${ep.error}`);
  }

  console.log('\n\n📊 ESTADÍSTICAS:');
  console.log('-'.repeat(60));
  console.log(`  Funcionales:    ${results.working.length}`);
  console.log(`  Prohibidos:     ${results.forbidden.length}`);
  console.log(`  No encontrados: ${results.notFound.length}`);
  console.log(`  Otros errores:  ${results.errors.length}`);

  return results;
}

// Ejecutar
exploreApi()
  .then(() => {
    console.log('\n✨ Exploración completada\n');
  })
  .catch(err => {
    console.error('Error:', err);
  });
