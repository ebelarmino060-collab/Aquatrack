const express = require('express');
const router = express.Router();
const https = require('https');

// PSGC API base URL
const PSGC_BASE = 'https://psgc.gitlab.io/api';

// Helper: fetch from PSGC API
function fetchPSGC(path, res) {
    const url = `${PSGC_BASE}${path}`;
    
    https.get(url, (response) => {
        let data = '';
        response.on('data', (chunk) => { data += chunk; });
        response.on('end', () => {
            try {
                const parsed = JSON.parse(data);
                res.json({ success: true, data: parsed });
            } catch (e) {
                res.status(500).json({ success: false, message: 'Error parsing location data' });
            }
        });
    }).on('error', (err) => {
        console.error('PSGC API error:', err.message);
        res.status(500).json({ success: false, message: 'Error fetching location data' });
    });
}

// Get all regions
router.get('/regions', (req, res) => {
    fetchPSGC('/regions/', res);
});

// Get provinces by region code
router.get('/regions/:code/provinces', (req, res) => {
    fetchPSGC(`/regions/${req.params.code}/provinces/`, res);
});

// Get cities/municipalities by province code
router.get('/provinces/:code/cities-municipalities', (req, res) => {
    fetchPSGC(`/provinces/${req.params.code}/cities-municipalities/`, res);
});

// Get barangays by city/municipality code
router.get('/cities-municipalities/:code/barangays', (req, res) => {
    fetchPSGC(`/cities-municipalities/${req.params.code}/barangays/`, res);
});

// Get all provinces (for quick access)
router.get('/provinces', (req, res) => {
    fetchPSGC('/provinces/', res);
});

// Get all cities (for quick access)
router.get('/cities', (req, res) => {
    fetchPSGC('/cities-municipalities/', res);
});

module.exports = router;
