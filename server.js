const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// In-memory runtime persistent state allocation
let savedConfigurations = [];

/**
 * @route POST /api/rack-configurations
 * @desc Accepts data objects representing tailored hardware stack deployments.
 */
app.post('/api/rack-configurations', (req, res) => {
  const { uCount, depth, slots } = req.body;

  if (!uCount || !depth || !slots) {
    return res.status(400).json({ 
      error: 'Invalid structural representation. uCount, depth, and structural slot maps are strictly mandatory.' 
    });
  }

  const generatedPayload = {
    id: `RACK-${Math.random().toString(36).substr(2, 9).toUpperCase()}`,
    uCount,
    depth,
    slots,
    compiledAt: new Date().toISOString()
  };

  savedConfigurations.push(generatedPayload);
  
  console.log(`[Storage Pipeline] New structural layout cached: ${generatedPayload.id} (${uCount}U, ${depth}mm Depth Profile)`);
  return res.status(201).json(generatedPayload);
});

/**
 * @route GET /api/rack-configurations
 * @desc Retrieves all saved custom builds.
 */
app.get('/api/rack-configurations', (req, res) => {
  return res.status(200).json(savedConfigurations);
});

const SYSTEM_PORT = 5000;
app.listen(SYSTEM_PORT, () => {
  console.log(`[Production Daemon Execution Thread] Running seamlessly across node interfaces on port: ${SYSTEM_PORT}`);
});