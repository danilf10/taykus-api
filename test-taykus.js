import axios from 'axios';
import https from 'https';
import dotenv from 'dotenv';

dotenv.config();

const TAYKUS_API_URL = process.env.TAYKUS_API_URL;
const TAYKUS_API_KEY = process.env.TAYKUS_API_KEY;
const TAYKUS_CLUB_ID = process.env.TAYKUS_CLUB_ID;

const client = axios.create({
  baseURL: TAYKUS_API_URL,
  headers: {
    'accept': 'application/json',
    'content-type': 'application/*+json',
    'x-api-key': TAYKUS_API_KEY
  },
  httpsAgent: new https.Agent({
    rejectUnauthorized: false
  })
});

async function testTaykusAPI() {
  console.log('🧪 Testing Taykus API Connection...\n');
  console.log('Config:');
  console.log('- API URL:', TAYKUS_API_URL);
  console.log('- Club ID:', TAYKUS_CLUB_ID);
  console.log('- API Key:', TAYKUS_API_KEY?.substring(0, 10) + '...\n');

  // Test 1: Get availability prices
  console.log('📅 Test 1: Getting availability prices for tomorrow...');
  try {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(10, 0, 0, 0);
    const dateStr = tomorrow.toISOString().split('.')[0]; // Format: 2026-03-12T10:00:00

    const response = await client.post('/Bookings/padel/availability/prices', {
      date: dateStr,
      clubId: TAYKUS_CLUB_ID
    });

    console.log('✅ Success! Response:');
    console.log(JSON.stringify(response.data, null, 2));
  } catch (error) {
    console.log('❌ Error:', error.response?.status, error.response?.statusText);
    console.log('Response:', error.response?.data);
  }

  console.log('\n---\n');

  // Test 2: Get availability
  console.log('📅 Test 2: Getting availability...');
  try {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(10, 0, 0, 0);
    const dateStr = tomorrow.toISOString().split('.')[0];

    const response = await client.post('/Bookings/padel/availability', {
      date: dateStr,
      clubId: TAYKUS_CLUB_ID
    });

    console.log('✅ Success! Response:');
    console.log(JSON.stringify(response.data, null, 2));
  } catch (error) {
    console.log('❌ Error:', error.response?.status, error.response?.statusText);
    console.log('Response:', error.response?.data);
  }

  console.log('\n---\n');

  // Test 3: Get bookings
  console.log('📋 Test 3: Getting bookings list...');
  try {
    const response = await client.get('/Bookings/padel');

    console.log('✅ Success! Response:');
    console.log(JSON.stringify(response.data, null, 2));
  } catch (error) {
    console.log('❌ Error:', error.response?.status, error.response?.statusText);
    console.log('Response:', error.response?.data);
  }
}

testTaykusAPI();
