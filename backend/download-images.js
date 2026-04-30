const https = require('https');
const fs = require('fs');
const dir = __dirname + '/uploads/products';

// Check what we have
const files = fs.readdirSync(dir);
console.log('Current files:');
files.forEach(f => console.log(`  ${f}: ${fs.statSync(dir + '/' + f).size} bytes`));

// Images to download (only missing/failed ones)
const needed = [];
if (!files.includes('tilapia.jpg') || fs.statSync(dir + '/tilapia.jpg').size < 1000) {
  needed.push({ name: 'tilapia.jpg', urls: [
    'https://images.unsplash.com/photo-1535591273668-578e31182c4f?w=800&q=80',
    'https://images.unsplash.com/photo-1583212292454-1fe6229603b7?w=800&q=80',
    'https://images.unsplash.com/photo-1544943910-a94e19d4e8fa?w=800&q=80'
  ]});
}
if (!files.includes('bangus.jpg') || fs.statSync(dir + '/bangus.jpg').size < 1000) {
  needed.push({ name: 'bangus.jpg', urls: [
    'https://images.unsplash.com/photo-1535591273668-578e31182c4f?w=800&q=80',
    'https://images.unsplash.com/photo-1606567595334-d39972c85dbe?w=800&q=80',
    'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?w=800&q=80'
  ]});
}

// Also re-download all with better single-fish images
const allImages = [
  { name: 'tuna.jpg', urls: ['https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=800&q=80'] },
  { name: 'galunggong.jpg', urls: ['https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?w=800&q=80'] },
  { name: 'tilapia.jpg', urls: [
    'https://images.unsplash.com/photo-1535591273668-578e31182c4f?w=800&q=80',
    'https://images.unsplash.com/photo-1606567595334-d39972c85dbe?w=800&q=80'
  ]},
  { name: 'salmon.jpg', urls: ['https://images.unsplash.com/photo-1574781330855-d0db8cc6a79c?w=800&q=80'] },
  { name: 'bangus.jpg', urls: [
    'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?w=800&q=80',
    'https://images.unsplash.com/photo-1606567595334-d39972c85dbe?w=800&q=80'
  ]}
];

function downloadUrl(filePath, url) {
  return new Promise((resolve) => {
    const req = https.get(url, { headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' } }, (res) => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        https.get(res.headers.location, { headers: { 'User-Agent': 'Mozilla/5.0' } }, (res2) => {
          if (res2.statusCode !== 200) { resolve(false); return; }
          const stream = fs.createWriteStream(filePath);
          res2.pipe(stream);
          stream.on('finish', () => { stream.close(); resolve(fs.statSync(filePath).size > 1000); });
        }).on('error', () => resolve(false));
      } else if (res.statusCode === 200) {
        const stream = fs.createWriteStream(filePath);
        res.pipe(stream);
        stream.on('finish', () => { stream.close(); resolve(fs.statSync(filePath).size > 1000); });
      } else {
        resolve(false);
      }
    });
    req.on('error', () => resolve(false));
  });
}

(async () => {
  for (const item of allImages) {
    const filePath = dir + '/' + item.name;
    // Skip if already have a good file
    if (fs.existsSync(filePath) && fs.statSync(filePath).size > 5000) {
      console.log(`${item.name}: already exists (${fs.statSync(filePath).size} bytes), skipping`);
      continue;
    }
    
    let success = false;
    for (const url of item.urls) {
      console.log(`Trying ${item.name}...`);
      success = await downloadUrl(filePath, url);
      if (success) {
        console.log(`${item.name}: ${fs.statSync(filePath).size} bytes - OK`);
        break;
      }
    }
    if (!success) console.log(`${item.name}: FAILED all URLs`);
  }
  
  // Final check
  console.log('\nFinal state:');
  fs.readdirSync(dir).forEach(f => console.log(`  ${f}: ${fs.statSync(dir + '/' + f).size} bytes`));
})();
