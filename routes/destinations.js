const express = require('express')
const router = express.Router();

const API_KEY =  process.env.OPENTRIPMAP_API_KEY;

const locations = {
    kigali: { lat: -1.9441, lon: 30.0619 },
    musanze: { lat: -1.4998, lon: 29.6349 },
    akagera: { lat: -1.8986, lon: 30.7494 },
    nyungwe: { lat: -2.4833, lon: 29.2833 },
    rubavu: { lat: -1.6792, lon: 29.2633 },
    karongi: { lat: -2.1530, lon: 29.3478 },
    huye: { lat: -2.5967, lon: 29.7394 }
};

router.get('/', async (req, res) => {
    try{
        if (!API_KEY){
            return res.status(500).json({
                error:'OpenTripMap API key is not configured'
                });
        }

        const location = String(
            req.query.location || "kigali"
        ).toLowerCase();

        if (!Object.prototype.hasOwnProperty.call(locations, location)) {
            return res.status(400).json({
                error: "Invalid location.",
                availableLocations: Object.keys(locations)
            });
        }
        const { lat, lon } = locations[location];

        const params = new URLSearchParams({
            apikey: API_KEY,
            lat: lat.toString(),
            lon: lon.toString(),
            radius: '20000',
            limit: '20',
            rate: '2',
            format: 'json'
        });

        const response = await fetch(
                `https://api.opentripmap.com/0.1/en/places/radius?${params}`,
            { signal: AbortSignal.timeout(15000) }
        );

        if (!response.ok) {
            console.error('OpenTripMap returned:', response.status);

            return res.status(502).json({
                error:'The tourism service is temporarily unavailable.'
        

        });

    }

 const data = await response.json();

 return res.json({
    source: 'OpenTripMap',
    location,
    count: data.length,
    destinations: data
 });

} catch (error) {
    console.error('Destination API error:', error.message);

    return res.status(502).json({
        error: 'Unable to retrieve destinations. Please try again later.'
    });
}

});

router.get('/details/:xid', async (req, res) => {
    try {
       if (!API_KEY) {
            return res.status(500).json({
                error: "OpenTripMap API key is not configured."
            });
    }

    const xid = req.params.xid;

    if (!/^[a-zA-Z0-9_-]+$/.test(xid)) {
        return res.status(400).json({
            error: 'Invalid attraction ID.'
        })
    }

    const params = new URLSearchParams({
        apikey: API_KEY
    });
    
      const response = await fetch(
            `https://api.opentripmap.com/0.1/en/places/xid/${encodeURIComponent(xid)}?${params}`,
            { signal: AbortSignal.timeout(15000) }
        );

        if (!response.ok) {
            return res.status(response.status ===404 ? 404 : 502).json({
              error: response.status ===404 
              ? 'Attraction not found.'
              : 'unable to retrieve attraction details'  
            });

        }

        const details = await response.json();

        return res.json({
            source: 'OpenTripMap',
            attraction: details
        });

    } catch (error) {
        console.error('Attraction details error', error.message);

        return res.status(502).json({
            error: 'Unable to retrieve attraction details'
        });

    }

    });

    module.exports = router;