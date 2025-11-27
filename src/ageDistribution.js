const db = require('./db');

async function calculateAgeDistribution() {
  return new Promise((resolve, reject) => {
    db.get('SELECT COUNT(*) as total FROM users', (err, totalRow) => {
      if (err) return reject(err);
      
      const total = totalRow.total;
      
      db.get(`
        SELECT 
          SUM(CASE WHEN age < 20 THEN 1 ELSE 0 END) as lt20,
          SUM(CASE WHEN age >= 20 AND age <= 40 THEN 1 ELSE 0 END) as b20_40,
          SUM(CASE WHEN age > 40 AND age <= 60 THEN 1 ELSE 0 END) as b40_60,
          SUM(CASE WHEN age > 60 THEN 1 ELSE 0 END) as gt60
        FROM users
      `, (err, counts) => {
        if (err) return reject(err);
        
        const distribution = {
          '< 20': Math.round((counts.lt20 / total) * 100) || 0,
          '20 to 40': Math.round((counts.b20_40 / total) * 100) || 0,
          '40 to 60': Math.round((counts.b40_60 / total) * 100) || 0,
          '> 60': Math.round((counts.gt60 / total) * 100) * 100 || 0
        };
        
        console.log('Age-Group    % Distribution');
        console.log('< 20         ' + distribution['< 20']);
        console.log('20 to 40     ' + distribution['20 to 40']);
        console.log('40 to 60     ' + distribution['40 to 60']);
        console.log('> 60         ' + distribution['> 60']);
        
        resolve(distribution);
      });
    });
  });
}

module.exports = { calculateAgeDistribution };
