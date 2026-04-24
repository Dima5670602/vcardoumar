const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { generateVCard } = require('../services/vcardService');
const historyService = require('../services/historyService');

const router = express.Router();

const validateVCardData = (data) => {
  const errors = [];
  
  if (!data.firstName || data.firstName.trim() === '') {
    errors.push('First name is required');
  }
  if (!data.lastName || data.lastName.trim() === '') {
    errors.push('Last name is required');
  }
  if (!data.phone || data.phone.trim() === '') {
    errors.push('Phone number is required');
  }
  if (!data.email || data.email.trim() === '') {
    errors.push('Email is required');
  }
  
  if (data.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
    errors.push('Invalid email format');
  }
  
  if (data.phone && !/^[\d\s\-+()]+$/.test(data.phone)) {
    errors.push('Invalid phone format');
  }
  
  return errors;
};

router.post('/create', async (req, res, next) => {
  try {
    const data = req.body;
    
    const errors = validateVCardData(data);
    if (errors.length > 0) {
      return res.status(400).json({
        status: 'error',
        message: 'Validation failed',
        errors: errors
      });
    }

    const cardId = uuidv4();
    const vcardString = generateVCard(data);
    const filename = data.filename || `${data.firstName}_${data.lastName}_vcard`;
    
    const card = {
      id: cardId,
      data: data,
      vcard: vcardString,
      createdAt: new Date().toISOString(),
      filename: filename
    };
    
    historyService.addCard(card);
    
    const baseUrl = `${req.protocol}://${req.get('host')}`;
    
    res.status(201).json({
      status: 'success',
      message: 'vCard created successfully',
      data: {
        id: cardId,
        vcard: vcardString,
        filename: filename,
        downloadUrl: `${baseUrl}/api/vcard/${cardId}/download`,
        viewUrl: `${baseUrl}/api/vcard/${cardId}`
      }
    });
  } catch (error) {
    next(error);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const card = historyService.getCard(id);
    
    if (!card) {
      return res.status(404).json({
        status: 'error',
        message: 'vCard not found'
      });
    }
    
    const baseUrl = `${req.protocol}://${req.get('host')}`;
    
    res.json({
      status: 'success',
      data: {
        ...card,
        downloadUrl: `${baseUrl}/api/vcard/${id}/download`
      }
    });
  } catch (error) {
    next(error);
  }
});

router.get('/:id/download', async (req, res, next) => {
  try {
    const { id } = req.params;
    const card = historyService.getCard(id);
    
    if (!card) {
      return res.status(404).json({
        status: 'error',
        message: 'vCard not found'
      });
    }
    
    res.setHeader('Content-Type', 'text/vcard;charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${card.filename}.vcf"`);
    
    res.send(card.vcard);
  } catch (error) {
    next(error);
  }
});

module.exports = router;