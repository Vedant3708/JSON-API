require('dotenv').config();
const express = require('express');
const db = require('./db');
const { convertCsvToJson } = require('./csvParser');
const { calculateAgeDistribution } = require('./ageDistribution');

const app = express();
app.use(express.json());

app.post('/import', async (req, res) => {
  try {
    const csvPath = process.env.CSV_FILE_PATH;
    
    if (!csvPath || !require('fs').existsSync(csvPath)) {
      return res.status(400).json({ error: 'CSV file not found at ' + csvPath });
    }
    
    console.log('Reading CSV from:', csvPath);
    
    // Parse CSV to JSON
    const records = await convertCsvToJson(csvPath);
    console.log(`Parsed ${records.length} records`);
    
    // Clear existing data
    db.run('DELETE FROM users');
    
    // Insert records
    const stmt = db.prepare(`
      INSERT INTO users ("name", age, address, additional_info) 
      VALUES (?, ?, ?, ?)
    `);
    
    for (const record of records) {
      const firstName = record['name']?.firstName || '';
      const lastName = record['name']?.lastName || '';
      const age = parseInt(record.age) || 0;
      
      // Extract address
      const address = record.address || null;
      
      // Create additional_info (everything else except name.*, age, address.*)
      const additional = { ...record };
      delete additional['name'];
      delete additional.age;
      delete additional.address;
      if (Object.keys(additional).length === 0) additional = null;
      
      stmt.run(
        `${firstName} ${lastName}`.trim(),
        age,
        JSON.stringify(address),
        JSON.stringify(additional)
      );
    }
    
    stmt.finalize();
    
    // Calculate and print age distribution
    await calculateAgeDistribution();
    
    res.json({
      success: true,
      imported: records.length,
      message: 'CSV imported successfully and age distribution printed'
    });
    
  } catch (error) {
    console.error('Import error:', error);
    res.status(500).json({ error: error.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log('POST to /import to process CSV');
});
