const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const vcardRoutes = require('./routes/vcard');
const qrcodeRoutes = require('./routes/qrcode');
const historyRoutes = require('./routes/history');
const { generateQRCode, generateQRCodeSVG } = require('./services/qrcodeService');
const { generateVCard } = require('./services/vcardService');

const app = express();
const PORT = process.env.PORT || 3333;

// Données de la carte — modifier ici pour changer les infos
const CONTACT = {
  firstName:  'Cheick Oumar',
  lastName:   'Congo',
  nickname:   'Chéquier',
  phone:      '+22670310034',
  email:      'congocheickoumar@gmail.com',
  profession: 'Commerçant'
};

app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

app.use(express.static(path.join(__dirname, '../public')));
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

app.use('/api/vcard', vcardRoutes);
app.use('/api/qrcode', qrcodeRoutes);
app.use('/api/history', historyRoutes);

app.get('/api/health', (req, res) => {
  res.json({ status: 'success', message: 'vCard QR Code Generator API is running', version: '1.0.0' });
});

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/index.html'));
});

app.get('/favicon.ico', (req, res) => res.status(204).end());

app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(err.status || 500).json({
    status: 'error',
    message: err.message || 'Internal server error'
  });
});

async function generateStartupCard() {
  const exportsDir = path.join(__dirname, '../public/exports');
  if (!fs.existsSync(exportsDir)) fs.mkdirSync(exportsDir, { recursive: true });

  const [qrResult, svgResult] = await Promise.all([
    generateQRCode(CONTACT, { width: 600, quality: 'H', filename: 'Congo_CheickOumar' }),
    generateQRCodeSVG(CONTACT, { width: 600, quality: 'H', filename: 'Congo_CheickOumar' })
  ]);

  fs.writeFileSync(path.join(exportsDir, 'Congo_CheickOumar.png'), qrResult.buffer);
  fs.writeFileSync(path.join(exportsDir, 'Congo_CheickOumar.svg'), svgResult.svg);
  fs.writeFileSync(path.join(exportsDir, 'Congo_CheickOumar.vcf'), generateVCard(CONTACT));

  console.log('✅ QR code et vCard générés dans public/exports/');
}

app.listen(PORT, () => {
  console.log(`
╔═══════════════════════════════════════════════════════════╗
║     vCard QR Code Generator — Congo Cheick Oumar         ║
╠═══════════════════════════════════════════════════════════╣
║  Page  : http://localhost:${PORT}                           ║
║  Santé : http://localhost:${PORT}/api/health                ║
╚═══════════════════════════════════════════════════════════╝
  `);
  generateStartupCard().catch(err => console.error('Erreur génération QR :', err));
});

module.exports = app;
