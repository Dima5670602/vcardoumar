const express = require('express');
const path = require('path');
const fs = require('fs');
const { v4: uuidv4 } = require('uuid');
const { generateQRCode, generateQRCodeSVG, generatePreviewDataUrl } = require('../services/qrcodeService');
const historyService = require('../services/historyService');

const router = express.Router();

router.post('/generate', async (req, res, next) => {
  try {
    const {
      firstName,
      lastName,
      nickname,
      phone,
      email,
      profession,
      company,
      address,
      website,
      whatsapp,
      linkedin,
      facebook,
      color = '#000000',
      backgroundColor = '#ffffff',
      width = 400,
      margin = 2,
      quality = 'H',
      filename
    } = req.body;

    const errors = [];
    if (!firstName || String(firstName).trim() === '') errors.push('First name is required');
    if (!lastName || String(lastName).trim() === '') errors.push('Last name is required');
    if (!phone || String(phone).trim() === '') errors.push('Phone number is required');
    if (!email || String(email).trim() === '') errors.push('Email is required');
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.push('Invalid email format');
    if (phone && !/^[\d\s\-+()]+$/.test(phone)) errors.push('Invalid phone format');

    if (errors.length > 0) {
      return res.status(400).json({
        status: 'error',
        message: 'Validation failed',
        errors
      });
    }

    const vcardData = {
      firstName, lastName, nickname, phone, email, profession, company,
      address, website, whatsapp, linkedin, facebook
    };

    const cardId = uuidv4();
    const fileName = filename || `${firstName}_${lastName}_${cardId.slice(0, 8)}`;

    const qrResult = await generateQRCode(vcardData, {
      color,
      backgroundColor,
      width,
      margin,
      quality,
      filename: fileName
    });

    const exportsDir = path.join(__dirname, '../../public/exports');
    if (!fs.existsSync(exportsDir)) {
      fs.mkdirSync(exportsDir, { recursive: true });
    }

    const qrPath = path.join(exportsDir, `${fileName}.png`);
    fs.writeFileSync(qrPath, qrResult.buffer);

    const svgResult = await generateQRCodeSVG(vcardData, {
      color,
      backgroundColor,
      width,
      margin,
      quality,
      filename: fileName
    });

    const svgPath = path.join(exportsDir, `${fileName}.svg`);
    fs.writeFileSync(svgPath, svgResult.svg);

    const card = {
      id: cardId,
      data: vcardData,
      vcard: qrResult.vcardString,
      createdAt: new Date().toISOString(),
      filename: fileName
    };
    historyService.addCard(card);

    const baseUrl = `${req.protocol}://${req.get('host')}`;
    
    res.json({
      status: 'success',
      data: {
        id: cardId,
        qrcode: {
          png: `${baseUrl}/exports/${fileName}.png`,
          svg: `${baseUrl}/exports/${fileName}.svg`,
          vcard: qrResult.vcardString
        },
        filename: fileName
      }
    });
  } catch (error) {
    next(error);
  }
});

router.post('/preview', async (req, res, next) => {
  try {
    const { firstName, lastName, nickname, phone, email, profession } = req.body;
    if (!firstName && !lastName && !phone && !email && !profession && !nickname) {
      return res.status(400).json({ status: 'error', message: 'Aucune donnée fournie' });
    }
    const dataUrl = await generatePreviewDataUrl({ firstName, lastName, nickname, phone, email, profession });
    res.json({ status: 'success', data: { dataUrl } });
  } catch (error) {
    next(error);
  }
});

router.post('/:id/regenerate', async (req, res, next) => {
  try {
    const { id } = req.params;
    const updates = req.body;
    
    const existingCard = historyService.getCard(id);
    if (!existingCard) {
      return res.status(404).json({
        status: 'error',
        message: 'Card not found'
      });
    }

    const updatedData = { ...existingCard.data, ...updates };
    
    const qrResult = await generateQRCode(updatedData, {
      color: updates.color || '#000000',
      backgroundColor: updates.backgroundColor || '#ffffff',
      width: updates.width || 400,
      margin: updates.margin || 2,
      quality: updates.quality || 'H',
      filename: updates.filename || existingCard.filename
    });

    const exportsDir = path.join(__dirname, '../../public/exports');
    const fileName = updates.filename || existingCard.filename;
    
    const qrPath = path.join(exportsDir, `${fileName}.png`);
    fs.writeFileSync(qrPath, qrResult.buffer);

    const baseUrl = `${req.protocol}://${req.get('host')}`;
    
    res.json({
      status: 'success',
      message: 'QR Code regenerated successfully',
      data: {
        qrcode: {
          png: `${baseUrl}/exports/${fileName}.png`,
          vcard: qrResult.vcardString
        },
        filename: fileName
      }
    });
  } catch (error) {
    next(error);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    
    const exportsDir = path.join(__dirname, '../../public/exports');
    const files = fs.readdirSync(exportsDir).filter(f => f.startsWith(id) || f.includes(id));
    
    const baseUrl = `${req.protocol}://${req.get('host')}`;
    
    res.json({
      status: 'success',
      data: {
        id,
        files: files.map(f => ({
          name: f,
          url: `${baseUrl}/exports/${f}`
        }))
      }
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;