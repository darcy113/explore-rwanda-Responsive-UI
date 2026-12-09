 require('dotenv').config();

 const express = require('express');
 const cors = require('cors');
 const path = require('path');

 const app = express();

const PORT = process.env.PORT || 3000;
const SERVER_NAME = process.env.SERVER_NAME || 'Local Development';

app.use(cors());
app.use(express.json());

app.use(express.static(path.join(__dirname, 'public')));

const destinationsRoutes = require('./routes/destinations')
app.use('/api/destinations', destinationsRoutes)

app.get('/api/health', (req, res) => {
    res.status(200).json({ 
        status: 'healthy',
        server: SERVER_NAME,
        application: 'Explore Rwanda',
        timestamp: new Date().toISOString()
    });
});

app.get('/api', (req, res) => {
    res.json({
        message: 'Welcome to the Explore Rwanda API!',
        version: '1.0.0'
});
});     
 
app.listen(PORT, '0.0.0.0',() => {
    console.log(`Explore Rwandais running on port ${PORT}`);
    console.log(`Server Name: ${SERVER_NAME}`);
});