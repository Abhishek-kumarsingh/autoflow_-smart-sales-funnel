import { initializeApp, cert, getApps } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import * as path from 'path';

// Using the provided service account JSON key
const serviceAccount = require(path.join(process.cwd(), 'automation-4b14d-firebase-adminsdk-fbsvc-2095cf7ff3.json'));

if (!getApps().length) {
  initializeApp({
    credential: cert(serviceAccount)
  });
}

const db = getFirestore();

const firstNames = ['Aarav', 'Vivaan', 'Aditya', 'Vihaan', 'Arjun', 'Sai', 'Ayaan', 'Krishna', 'Ishaan', 'Shaurya', 'Aadhya', 'Diya', 'Kashvi', 'Aanya', 'Pari', 'Ananya', 'Aaradhya', 'Saanvi', 'Kiara', 'Myra', 'Kabir', 'Rohan', 'Karan', 'Tarun', 'Manoj'];
const lastNames = ['Sharma', 'Verma', 'Gupta', 'Singh', 'Kumar', 'Patel', 'Desai', 'Joshi', 'Reddy', 'Chatterjee', 'Bose', 'Das', 'Roy', 'Chauhan', 'Mehta', 'Nair', 'Menon', 'Iyer', 'Pillai', 'Rao'];
const cities = ['Mumbai', 'Delhi', 'Bangalore', 'Chennai', 'Hyderabad', 'Pune', 'Kolkata', 'Ahmedabad', 'Surat', 'Jaipur'];
const interests = ['Swift ZXI', 'Creta SX', 'Nexon EV', 'Harrier Dark Edition', 'City ZX'];
const purposes = ['Daily Commute', 'Family Trips', 'Executive Travel', 'Eco-friendly', 'City Driving', 'Highway Cruising', 'Luxury & Comfort', 'First Car'];
const budgets = ['5L - 8L', '8L - 12L', '12L - 16L', '15L - 20L', '20L+'];
const statuses = ['Hot', 'Warm', 'Cold'];

function getRandomInt(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function getRandomElement(arr: any[]) {
  return arr[Math.floor(Math.random() * arr.length)];
}

async function addMoreData() {
  console.log('Generating and adding 50 more realistic leads and bookings...');
  
  const dateOptions = [
    { date: '2026-04-03', time: '10:00 AM' },
    { date: '2026-04-04', time: '11:00 AM' },
    { date: '2026-04-05', time: '02:00 PM' },
    { date: '2026-04-06', time: '03:30 PM' },
    { date: '2026-04-07', time: '09:00 AM' },
    { date: '2026-04-08', time: '01:00 PM' },
    { date: '2026-04-09', time: '04:30 PM' },
    { date: '2026-04-10', time: '12:00 PM' }
  ];

  for (let i = 0; i < 50; i++) {
    const fn = getRandomElement(firstNames);
    const ln = getRandomElement(lastNames);
    const name = `${fn} ${ln}`;
    const email = `${fn.toLowerCase()}.${ln.toLowerCase()}${getRandomInt(10, 99)}@gmail.com`;
    const phone = `+91 ${getRandomInt(7000000000, 9999999999)}`;
    const budget = getRandomElement(budgets);
    const city = getRandomElement(cities);
    const purpose = getRandomElement(purposes);
    const interest = getRandomElement(interests);
    const status = getRandomElement(statuses);
    
    let score = 0;
    if (status === 'Hot') score = getRandomInt(80, 100);
    else if (status === 'Warm') score = getRandomInt(50, 79);
    else score = getRandomInt(10, 49);

    const leadRef = await db.collection('leads').add({
      name,
      email,
      phone,
      budget,
      city,
      purpose,
      score,
      status,
      interest,
      createdAt: new Date(Date.now() - getRandomInt(0, 7 * 24 * 60 * 60 * 1000)).toISOString() // Random time in the last 7 days
    });

    // For Hot and some Warm leads, create a booking
    if (status === 'Hot' || (status === 'Warm' && Math.random() > 0.5)) {
      const schedule = getRandomElement(dateOptions);
      await db.collection('bookings').add({
        leadId: leadRef.id,
        carModel: interest,
        date: schedule.date,
        time: schedule.time,
        status: status === 'Hot' ? 'Confirmed' : 'Pending',
        createdAt: new Date().toISOString()
      });
    }
  }

  console.log('✅ Added 50 more leads and their associated bookings!');
}

addMoreData().catch(console.error);
