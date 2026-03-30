const express = require('express');
const authMiddleware = require('../middleware/auth');
const { validateRequest, schemas } = require('../middleware/validation');
const cantonService = require('../services/cantonService');
const User = require('../models/User');

const router = express.Router();

router.get('/', authMiddleware, async (req, res) => {
  try {
    if (!req.partyId) {
      return res.json({
        success: true,
        data: [],
        notice: 'No Canton party allocated. Start Canton Network and re-register to enable IOU operations.'
      });
    }

    const ious = await cantonService.queryIOUs(req.partyId);

    const formattedIOUs = ious.map(iou => ({
      contractId: iou.contractId,
      issuer: iou.payload.issuer,
      owner: iou.payload.owner,
      amount: parseFloat(iou.payload.amount),
      currency: iou.payload.currency,
      role: iou.payload.issuer === req.partyId ? 'issuer' : 'owner'
    }));

    res.json({
      success: true,
      data: formattedIOUs
    });
  } catch (error) {
    console.error('Get IOUs error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch IOUs'
    });
  }
});

router.post('/', authMiddleware, validateRequest(schemas.createIOU), async (req, res) => {
  try {
    const { ownerParty, amount, currency } = req.body;

    if (!req.partyId) {
      return res.status(400).json({
        success: false,
        error: 'User does not have a Canton party allocated'
      });
    }

    const result = await cantonService.createIOU(
      req.partyId,
      ownerParty,
      amount,
      currency
    );

    res.status(201).json({
      success: true,
      message: 'IOU created successfully',
      data: {
        contractId: result.contractId,
        issuer: result.payload.issuer,
        owner: result.payload.owner,
        amount: parseFloat(result.payload.amount),
        currency: result.payload.currency
      }
    });
  } catch (error) {
    console.error('Create IOU error:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to create IOU'
    });
  }
});

router.post('/:contractId/transfer', authMiddleware, validateRequest(schemas.transferIOU), async (req, res) => {
  try {
    const { contractId } = req.params;
    const { newOwner } = req.body;

    if (!req.partyId) {
      return res.status(400).json({
        success: false,
        error: 'User does not have a Canton party allocated'
      });
    }

    const result = await cantonService.transferIOU(
      contractId,
      req.partyId,
      newOwner
    );

    res.json({
      success: true,
      message: 'IOU transferred successfully',
      data: {
        contractId: result.exerciseResult.contractId,
        newOwner: newOwner
      }
    });
  } catch (error) {
    console.error('Transfer IOU error:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to transfer IOU'
    });
  }
});

router.post('/:contractId/repay', authMiddleware, async (req, res) => {
  try {
    const { contractId } = req.params;

    if (!req.partyId) {
      return res.status(400).json({
        success: false,
        error: 'User does not have a Canton party allocated'
      });
    }

    await cantonService.repayIOU(contractId, req.partyId);

    res.json({
      success: true,
      message: 'IOU repaid successfully'
    });
  } catch (error) {
    console.error('Repay IOU error:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to repay IOU'
    });
  }
});

router.get('/:contractId', authMiddleware, async (req, res) => {
  try {
    const { contractId } = req.params;

    if (!req.partyId) {
      return res.status(400).json({
        success: false,
        error: 'User does not have a Canton party allocated'
      });
    }

    const ious = await cantonService.queryIOUs(req.partyId);
    const iou = ious.find(i => i.contractId === contractId);

    if (!iou) {
      return res.status(404).json({
        success: false,
        error: 'IOU not found'
      });
    }

    res.json({
      success: true,
      data: {
        contractId: iou.contractId,
        issuer: iou.payload.issuer,
        owner: iou.payload.owner,
        amount: parseFloat(iou.payload.amount),
        currency: iou.payload.currency,
        role: iou.payload.issuer === req.partyId ? 'issuer' : 'owner'
      }
    });
  } catch (error) {
    console.error('Get IOU error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch IOU'
    });
  }
});

module.exports = router;
