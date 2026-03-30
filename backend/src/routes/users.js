const express = require('express');
const authMiddleware = require('../middleware/auth');
const User = require('../models/User');
const cantonService = require('../services/cantonService');

const router = express.Router();

router.get('/', authMiddleware, async (req, res) => {
  try {
    const users = await User.getAll();
    
    const formattedUsers = users.map(user => ({
      id: user.id,
      username: user.username,
      email: user.email,
      party: user.party_id,
      createdAt: user.created_at
    }));

    res.json({
      success: true,
      data: formattedUsers
    });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch users'
    });
  }
});

router.get('/search', authMiddleware, async (req, res) => {
  try {
    const { q } = req.query;
    
    if (!q || q.length < 2) {
      return res.status(400).json({
        success: false,
        error: 'Search query must be at least 2 characters'
      });
    }

    const users = await User.getAll();
    const filtered = users.filter(user => 
      user.username.toLowerCase().includes(q.toLowerCase()) ||
      user.email.toLowerCase().includes(q.toLowerCase())
    );

    const formattedUsers = filtered.map(user => ({
      id: user.id,
      username: user.username,
      email: user.email,
      party: user.party_id
    }));

    res.json({
      success: true,
      data: formattedUsers
    });
  } catch (error) {
    console.error('Search users error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to search users'
    });
  }
});

router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const user = await User.findById(id);

    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    res.json({
      success: true,
      data: {
        id: user.id,
        username: user.username,
        email: user.email,
        party: user.party_id,
        createdAt: user.created_at
      }
    });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch user'
    });
  }
});

router.get('/parties/all', authMiddleware, async (req, res) => {
  try {
    const parties = await cantonService.getAllParties();
    
    res.json({
      success: true,
      data: parties
    });
  } catch (error) {
    console.error('Get parties error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch parties'
    });
  }
});

module.exports = router;
