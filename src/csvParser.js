const fs = require('fs');
const path = require('path');

function parseCSVLine(line) {
  const result = [];
  let current = '';
  let inQuotes = false;
  
  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    
    if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === ',' && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += char;
    }
  }
  result.push(current.trim());
  return result;
}

function buildNestedObject(flatObj) {
  const nested = {};
  
  for (const [key, value] of Object.entries(flatObj)) {
    if (key.includes('.')) {
      const parts = key.split('.');
      let current = nested;
      
      for (let i = 0; i < parts.length - 1; i++) {
        const part = parts[i];
        current[part] = current[part] || {};
        current = current[part];
      }
      current[parts[parts.length - 1]] = value;
    } else {
      nested[key] = value;
    }
  }
  return nested;
}

async function convertCsvToJson(filePath) {
  return new Promise((resolve, reject) => {
    const stream = fs.createReadStream(filePath, { encoding: 'utf8' });
    const headers = [];
    const records = [];
    let firstLine = true;
    
    stream.on('data', (chunk) => {
      const lines = chunk.toString().split('\n');
      
      for (const line of lines) {
        if (line.trim()) {
          const values = parseCSVLine(line);
          
          if (firstLine) {
            headers.push(...values);
            firstLine = false;
          } else {
            const record = {};
            values.forEach((value, index) => {
              if (headers[index]) {
                record[headers[index]] = value;
              }
            });
            records.push(buildNestedObject(record));
          }
        }
      }
    });
    
    stream.on('end', () => {
      resolve(records);
    });
    
    stream.on('error', reject);
  });
}

module.exports = { convertCsvToJson };
