const express = require('express');
const historyService = require('../services/historyService');

const router = express.Router();

router.get('/', (req, res, next) => {
  try {
    const cards = historyService.getAllCards();
    
    res.json({
      status: 'success',
      data: cards.map(card => ({
        id: card.id,
        filename: card.filename,
        firstName: card.data.firstName,
        lastName: card.data.lastName,
        createdAt: card.createdAt
      }))
    });
  } catch (error) {
    next(error);
  }
});

router.get('/:id', (req, res, next) => {
  try {
    const { id } = req.params;
    const card = historyService.getCard(id);
    
    if (!card) {
      return res.status(404).json({
        status: 'error',
        message: 'Card not found'
      });
    }
    
    res.json({
      status: 'success',
      data: card
    });
  } catch (error) {
    next(error);
  }
});

router.put('/:id', (req, res, next) => {
  try {
    const { id } = req.params;
    const updates = req.body;
    
    const updatedCard = historyService.updateCard(id, updates);
    
    if (!updatedCard) {
      return res.status(404).json({
        status: 'error',
        message: 'Card not found'
      });
    }
    
    res.json({
      status: 'success',
      message: 'Card updated successfully',
      data: updatedCard
    });
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', (req, res, next) => {
  try {
    const { id } = req.params;
    const deleted = historyService.deleteCard(id);
    
    if (!deleted) {
      return res.status(404).json({
        status: 'error',
        message: 'Card not found'
      });
    }
    
    res.json({
      status: 'success',
      message: 'Card deleted successfully'
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;