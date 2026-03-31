import { initializeApp, cert } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import * as path from 'path';

// Using the provided service account JSON key
const serviceAccount = require(path.join(process.cwd(), 'automation-4b14d-firebase-adminsdk-fbsvc-2095cf7ff3.json'));

initializeApp({
  credential: cert(serviceAccount)
});

const db = getFirestore();

const cars = [
  { model: 'Swift ZXI', type: 'Hatchback', price: 850000, description: 'Fuel-efficient city car with premium features.', image: 'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&q=80&w=800' },
  { model: 'Creta SX', type: 'SUV', price: 1650000, description: 'Popular compact SUV with panoramic sunroof.', image: 'https://images.unsplash.com/photo-1542362567-b07e54358753?auto=format&fit=crop&q=80&w=800' },
  { model: 'Nexon EV', type: 'Electric SUV', price: 1800000, description: 'India\'s favorite electric SUV with great range.', image: 'https://images.unsplash.com/photo-1617788138017-80ad40651399?auto=format&fit=crop&q=80&w=800' },
  { model: 'Harrier Dark Edition', type: 'SUV', price: 2200000, description: 'Bold stance, premium interior, powerful engine.', image: 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&q=80&w=800' },
  { model: 'City ZX', type: 'Sedan', price: 1550000, description: 'Classic executive sedan with advanced safety (ADAS).', image: 'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?auto=format&fit=crop&q=80&w=800' }
];

const dealers = [
  { name: 'Prime Motors', city: 'Mumbai', address: 'Andheri West, Link Road', phone: '+91 98765 43210' },
  { name: 'Automax Elite', city: 'Delhi', address: 'Connaught Place, Block C', phone: '+91 99887 76655' },
  { name: 'Bangalore Wheels', city: 'Bangalore', address: 'Indiranagar, 100ft Road', phone: '+91 88990 01122' },
  { name: 'Chennai Central Auto', city: 'Chennai', address: 'Anna Nagar East', phone: '+91 77665 54433' }
];

const leads = [
  { name: 'Rajesh Kumar', email: 'rajesh.k@gmail.com', phone: '+91 9876500001', budget: '15L - 20L', city: 'Mumbai', purpose: 'Daily Commute', score: 85, status: 'Hot', interest: 'Creta SX' },
  { name: 'Priya Sharma', email: 'priya.sharma92@yahoo.com', phone: '+91 9988700002', budget: '8L - 12L', city: 'Delhi', purpose: 'First Car', score: 60, status: 'Warm', interest: 'Swift ZXI' },
  { name: 'Amit Patel', email: 'amit.patel.biz@gmail.com', phone: '+91 8899000003', budget: '20L+', city: 'Bangalore', purpose: 'Highway Cruising', score: 92, status: 'Hot', interest: 'Harrier Dark Edition' },
  { name: 'Sneha Iyer', email: 'sneha.iyer@outlook.com', phone: '+91 7766500004', budget: '15L - 20L', city: 'Chennai', purpose: 'Eco-friendly', score: 45, status: 'Cold', interest: 'Nexon EV' },
  { name: 'Vikram Singh', email: 'vikram.s88@gmail.com', phone: '+91 9876500005', budget: '12L - 16L', city: 'Mumbai', purpose: 'Family Trips', score: 75, status: 'Warm', interest: 'City ZX' },
  { name: 'Neha Gupta', email: 'neha.g.design@gmail.com', phone: '+91 9988700006', budget: '15L - 20L', city: 'Delhi', purpose: 'Daily Commute', score: 88, status: 'Hot', interest: 'Nexon EV' },
  { name: 'Rahul Desai', email: 'rahul.desai1990@gmail.com', phone: '+91 8899000007', budget: '8L - 12L', city: 'Mumbai', purpose: 'City Driving', score: 30, status: 'Cold', interest: 'Swift ZXI' },
  { name: 'Anjali Verma', email: 'anjali.v.tech@yahoo.co.in', phone: '+91 7766500008', budget: '20L+', city: 'Bangalore', purpose: 'Luxury & Comfort', score: 95, status: 'Hot', interest: 'Harrier Dark Edition' },
  { name: 'Rohan Mehra', email: 'rmehra.official@gmail.com', phone: '+91 9876500009', budget: '15L - 20L', city: 'Delhi', purpose: 'Executive Travel', score: 65, status: 'Warm', interest: 'City ZX' },
  { name: 'Kavita Reddy', email: 'kavita.reddy.blr@gmail.com', phone: '+91 9988700010', budget: '15L - 20L', city: 'Bangalore', purpose: 'Daily Commute', score: 82, status: 'Hot', interest: 'Creta SX' },
];

async function clearCollection(collectionPath: string) {
  const ref = db.collection(collectionPath);
  const snapshot = await ref.get();
  if (snapshot.size === 0) return;
  const batch = db.batch();
  snapshot.docs.forEach((doc) => {
    batch.delete(doc.ref);
  });
  await batch.commit();
}

async function seed() {
  console.log('Clearing old data...');
  await Promise.all([
    clearCollection('cars'),
    clearCollection('dealers'),
    clearCollection('leads'),
    clearCollection('bookings')
  ]);
  
  console.log('Seeding cars...');
  for (const car of cars) {
    await db.collection('cars').add(car);
  }

  console.log('Seeding dealers...');
  for (const dealer of dealers) {
    await db.collection('dealers').add(dealer);
  }

  console.log('Seeding leads & bookings...');
  const dateOptions = [
    { date: '2026-03-28', time: '10:00 AM' },
    { date: '2026-03-29', time: '02:00 PM' },
    { date: '2026-03-30', time: '11:30 AM' },
    { date: '2026-04-01', time: '04:00 PM' },
    { date: '2026-04-02', time: '09:00 AM' }
  ];

  let i = 0;
  for (const lead of leads) {
    const leadRef = await db.collection('leads').add({
      ...lead,
      createdAt: new Date().toISOString()
    });

    if (lead.status === 'Hot' || lead.status === 'Warm') {
      const schedule = dateOptions[i % dateOptions.length];
      await db.collection('bookings').add({
        leadId: leadRef.id,
        carModel: lead.interest,
        date: schedule.date,
        time: schedule.time,
        status: lead.status === 'Hot' ? 'Confirmed' : 'Pending',
        createdAt: new Date().toISOString()
      });
      i++;
    }
  }

  console.log('✅ Production database successfully seeded with realistic dummy data!');
}

seed().catch(console.error);
