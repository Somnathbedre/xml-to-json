const express = require('express');
const path = require('path');
const fs = require('fs');
const multer = require('multer');
const { parseXmlToAst } = require('./parser/xmlParser');
const { astToJson } = require('./parser/xmlToJson');

const app = express();
app.use(express.json({ limit: '2mb' }));

// Static frontend
app.use(express.static(path.join(__dirname, '..', 'public')));

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

// POST :: /api/xmlToJson
// No body. Reads data/test.xml, converts to JSON, writes to output/output.json
app.post('/api/xmlToJson', async (req, res) => {
  try {
    const xmlFilePath = path.join(__dirname, '..', 'data', 'test.xml');
    const outputDir = path.join(__dirname, '..', 'output');
    const outputFilePath = path.join(outputDir, 'output.json');

    if (!fs.existsSync(xmlFilePath)) {
      return res.status(400).json({ error: 'Missing input file data/test.xml' });
    }

    const xmlContent = fs.readFileSync(xmlFilePath, 'utf8');

    const ast = parseXmlToAst(xmlContent);
    const jsonObj = astToJson(ast);

    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }
    fs.writeFileSync(outputFilePath, JSON.stringify(jsonObj, null, 4), 'utf8');

    // Return the JSON as response as well
    res.status(200).json(jsonObj);
  } catch (err) {
    console.error('Error in /api/xmlToJson:', err);
    res.status(500).json({ error: 'Failed to parse XML', details: err.message });
  }
});

// Multer setup for uploaded XML files (memory storage)
const upload = multer({
  storage: multer.memoryStorage(),
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/xml' || file.mimetype === 'text/xml' || file.originalname.endsWith('.xml')) {
      return cb(null, true);
    }
    cb(new Error('Only XML files are allowed'));
  },
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
});

// POST :: /api/xmlToJson/upload - accept any single file field name
app.post('/api/xmlToJson/upload', (req, res, next) => {
  // Use a catch-all multer that accepts the first file of any field name
  const anyField = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 5 * 1024 * 1024 },
  }).any();

  anyField(req, res, function (err) {
    if (err) return next(err);
    next();
  });
}, async (req, res) => {
  try {
    const file = Array.isArray(req.files) && req.files.length > 0 ? req.files[0] : null;
    if (!file) return res.status(400).json({ error: 'No file uploaded. Send as multipart/form-data.' });
    // Basic type guard: allow typical XML types or .xml files
    const isXml = file.mimetype === 'application/xml' || file.mimetype === 'text/xml' || (file.originalname && file.originalname.toLowerCase().endsWith('.xml'));
    if (!isXml) return res.status(400).json({ error: 'Uploaded file is not XML' });

    const xmlContent = file.buffer.toString('utf8');

    const ast = parseXmlToAst(xmlContent);
    const jsonObj = astToJson(ast);

    const outputDir = path.join(__dirname, '..', 'output');
    const outputFilePath = path.join(outputDir, 'output.json');
    if (!fs.existsSync(outputDir)) fs.mkdirSync(outputDir, { recursive: true });
    fs.writeFileSync(outputFilePath, JSON.stringify(jsonObj, null, 4), 'utf8');

    res.status(200).json(jsonObj);
  } catch (err) {
    console.error('Error in /api/xmlToJson/upload:', err);
    res.status(500).json({ error: 'Failed to parse uploaded XML', details: err.message });
  }
});

// GET :: /api/downloadJson - download the last converted JSON file
app.get('/api/downloadJson', (req, res) => {
  try {
    const outputFilePath = path.join(__dirname, '..', 'output', 'output.json');
    if (!fs.existsSync(outputFilePath)) return res.status(404).json({ error: 'output.json not found' });
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', 'attachment; filename="output.json"');
    fs.createReadStream(outputFilePath).pipe(res);
  } catch (err) {
    console.error('Error in /api/downloadJson:', err);
    res.status(500).json({ error: 'Failed to download JSON', details: err.message });
  }
});

// Serve output directory statically and provide last JSON as JSON
app.use('/output', express.static(path.join(__dirname, '..', 'output')));

// GET :: /api/lastJson - return the last converted JSON content
app.get('/api/lastJson', (req, res) => {
  try {
    const outputFilePath = path.join(__dirname, '..', 'output', 'output.json');
    if (!fs.existsSync(outputFilePath)) return res.status(404).json({ error: 'output.json not found' });
    const content = fs.readFileSync(outputFilePath, 'utf8');
    const obj = JSON.parse(content);
    res.status(200).json(obj);
  } catch (err) {
    console.error('Error in /api/lastJson:', err);
    res.status(500).json({ error: 'Failed to read last JSON', details: err.message });
  }
});

// POST :: /api/xmlToJson/raw - accept raw XML string in JSON body { xml: "..." }
app.post('/api/xmlToJson/raw', async (req, res) => {
  try {
    const xmlContent = (req.body && req.body.xml) || '';
    if (!xmlContent || typeof xmlContent !== 'string') {
      return res.status(400).json({ error: 'Provide body { xml: "<xml>...</xml>" }' });
    }

    const ast = parseXmlToAst(xmlContent);
    const jsonObj = astToJson(ast);

    const outputDir = path.join(__dirname, '..', 'output');
    const outputFilePath = path.join(outputDir, 'output.json');
    if (!fs.existsSync(outputDir)) fs.mkdirSync(outputDir, { recursive: true });
    fs.writeFileSync(outputFilePath, JSON.stringify(jsonObj, null, 4), 'utf8');

    res.status(200).json(jsonObj);
  } catch (err) {
    console.error('Error in /api/xmlToJson/raw:', err);
    res.status(500).json({ error: 'Failed to parse XML', details: err.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});


