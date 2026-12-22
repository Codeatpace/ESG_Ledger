import bcrypt from 'bcrypt';
import mongoose from 'mongoose';
import { User, EmissionFactor, Record } from '../models/index.js';
import env from '../config/env.js';
import { connectDB } from '../config/database.js';

const seedData = async () => {
  try {
    await connectDB();
    
    console.log('🌱 Starting seed...');
    
    // Clear existing data
    await User.deleteMany({});
    await EmissionFactor.deleteMany({});
    await Record.deleteMany({});
    console.log('🗑️  Cleared existing data');
    
    // Hash password for seed users
    const passwordHash = await bcrypt.hash(env.SEED_DEMO_PASSWORD, 10);
    
    // Create users (2 makers, 2 checkers)
    const users = await User.create([
      { name: 'Alice Maker', email: 'alice@demo.com', passwordHash, role: 'maker' },
      { name: 'Bob Maker', email: 'bob@demo.com', passwordHash, role: 'maker' },
      { name: 'Carol Checker', email: 'carol@demo.com', passwordHash, role: 'checker' },
      { name: 'Dave Checker', email: 'dave@demo.com', passwordHash, role: 'checker' }
    ]);
    console.log('✅ Created 4 users (2 makers, 2 checkers)');
    
    // Create emission factors (illustrative sample values)
    const factors = await EmissionFactor.create([
      { name: 'Diesel', unit: 'litres', value: 2.68, scope: 1, source: 'DEFRA', year: 2024 },
      { name: 'Petrol', unit: 'litres', value: 2.31, scope: 1, source: 'DEFRA', year: 2024 },
      { name: 'Natural Gas', unit: 'kWh', value: 0.184, scope: 1, source: 'EPA', year: 2024 },
      { name: 'Grid Electricity', unit: 'kWh', value: 0.417, scope: 2, source: 'Grid Mix', year: 2024 },
      { name: 'Business Travel', unit: 'km', value: 0.192, scope: 3, source: 'DEFRA', year: 2024 },
      { name: 'Purchased Goods', unit: 'kg', value: 1.5, scope: 3, source: 'Industry Avg', year: 2024 }
    ]);
    console.log('✅ Created 6 emission factors');
    
    // Create records across 3 sites and 4 months with mixed statuses
    const sites = ['Plant A', 'Plant B', 'Plant C'];
    const months = ['2026-01', '2026-02', '2026-03', '2026-04'];
    const statuses = ['DRAFT', 'SUBMITTED', 'APPROVED', 'REJECTED'];
    
    const records = [];
    let recordIndex = 0;
    
    for (const site of sites) {
      for (const month of months) {
        // Create 2-3 records per site/month
        const numRecords = 2 + Math.floor(Math.random() * 2);
        
        for (let i = 0; i < numRecords; i++) {
          const factor = factors[Math.floor(Math.random() * factors.length)];
          const activityValue = Math.floor(Math.random() * 10000) + 1000;
          const emissionsTco2e = (activityValue * factor.value) / 1000;
          const status = statuses[Math.floor(Math.random() * statuses.length)];
          const user = users[Math.floor(Math.random() * 2)]; // Use makers
          
          const record = {
            site,
            month,
            activityValue,
            unit: factor.unit,
            scope: factor.scope,
            factorSnapshot: {
              factorId: factor._id,
              name: factor.name,
              value: factor.value,
              source: factor.source,
              year: factor.year
            },
            emissionsTco2e,
            status,
            createdBy: user._id
          };
          
          // Add review data for non-draft records
          if (status === 'APPROVED' || status === 'REJECTED') {
            const checker = users[2 + Math.floor(Math.random() * 2)]; // Use checkers
            record.reviewedBy = checker._id;
            record.reviewComment = status === 'REJECTED' ? 'Please verify data source' : 'Approved';
          }
          
          records.push(record);
          recordIndex++;
        }
      }
    }
    
    await Record.create(records);
    console.log(`✅ Created ${records.length} records`);
    
    console.log('🌱 Seed complete!');
    console.log('\n📝 Demo credentials:');
    console.log('  Makers: alice@demo.com, bob@demo.com');
    console.log('  Checkers: carol@demo.com, dave@demo.com');
    console.log(`  Password: ${env.SEED_DEMO_PASSWORD}`);
    
    process.exit(0);
    
  } catch (error) {
    console.error('❌ Seed failed:', error);
    process.exit(1);
  }
};

seedData();
