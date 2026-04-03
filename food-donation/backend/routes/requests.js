const express = require('express');
const { Requests, Foods, Users } = require('../models/db');
const { authenticate, requireRole } = require('../middleware/auth');

const router = express.Router();

// GET /api/requests - Get requests relevant to current user
router.get('/', authenticate, (req, res) => {
  if (req.user.role === 'receiver') {
    const requests = Requests.findByReceiver(req.user.id).map(r => {
      const food = Foods.findById(r.foodId);
      return { ...r, food };
    });
    return res.json(requests);
  }

  if (req.user.role === 'donor') {
    // Get requests for all of this donor's foods
    const donorFoods = Foods.findByDonor(req.user.id).map(f => f.id);
    const requests = Requests.findAll()
      .filter(r => donorFoods.includes(r.foodId))
      .map(r => {
        const food = Foods.findById(r.foodId);
        const receiver = Users.findById(r.receiverId);
        return {
          ...r,
          food,
          receiverName: receiver?.name,
          receiverPhone: receiver?.phone
        };
      });
    return res.json(requests);
  }
});

// POST /api/requests - Receiver requests a food item
router.post('/', authenticate, requireRole('receiver'), (req, res) => {
  const { foodId, message } = req.body;
  if (!foodId) return res.status(400).json({ error: 'foodId is required' });

  const food = Foods.findById(foodId);
  if (!food) return res.status(404).json({ error: 'Food not found' });
  if (food.status !== 'available') {
    return res.status(400).json({ error: `Food is not available (status: ${food.status})` });
  }

  // Check if receiver already requested this food
  const existing = Requests.findByReceiver(req.user.id).find(r => r.foodId === foodId && r.status !== 'rejected');
  if (existing) return res.status(409).json({ error: 'You already requested this item' });

  const request = Requests.create({
    foodId,
    receiverId: req.user.id,
    receiverName: req.user.name,
    donorId: food.donorId,
    message: message || '',
    status: 'pending'
  });

  // Update food status to requested
  Foods.update(foodId, { status: 'requested' });

  res.status(201).json({ message: 'Request sent to donor', request });
});

// PUT /api/requests/:id/respond - Donor accepts or rejects
router.put('/:id/respond', authenticate, requireRole('donor'), (req, res) => {
  const { action } = req.body; // 'accept' or 'reject'
  if (!['accept', 'reject'].includes(action)) {
    return res.status(400).json({ error: 'action must be accept or reject' });
  }

  const request = Requests.findById(req.params.id);
  if (!request) return res.status(404).json({ error: 'Request not found' });
  if (request.donorId !== req.user.id) return res.status(403).json({ error: 'Not your request to handle' });
  if (request.status !== 'pending') return res.status(400).json({ error: 'Request already handled' });

  const newStatus = action === 'accept' ? 'accepted' : 'rejected';
  const updatedRequest = Requests.update(req.params.id, {
    status: newStatus,
    respondedAt: new Date().toISOString()
  });

  // Update food status accordingly
  if (action === 'accept') {
    Foods.update(request.foodId, { status: 'completed' });
  } else {
    // On rejection, make food available again
    Foods.update(request.foodId, { status: 'available' });
  }

  res.json({ message: `Request ${newStatus}`, request: updatedRequest });
});

// GET /api/requests/stats - Dashboard stats
router.get('/stats', authenticate, (req, res) => {
  if (req.user.role === 'donor') {
    const myFoods = Foods.findByDonor(req.user.id);
    const myFoodIds = myFoods.map(f => f.id);
    const allRequests = Requests.findAll().filter(r => myFoodIds.includes(r.foodId));
    return res.json({
      totalDonations: myFoods.length,
      available: myFoods.filter(f => f.status === 'available').length,
      requested: myFoods.filter(f => f.status === 'requested').length,
      completed: myFoods.filter(f => f.status === 'completed').length,
      pendingRequests: allRequests.filter(r => r.status === 'pending').length,
    });
  }

  if (req.user.role === 'receiver') {
    const myRequests = Requests.findByReceiver(req.user.id);
    return res.json({
      totalRequests: myRequests.length,
      pending: myRequests.filter(r => r.status === 'pending').length,
      accepted: myRequests.filter(r => r.status === 'accepted').length,
      rejected: myRequests.filter(r => r.status === 'rejected').length,
      availableFoods: Foods.findAll().filter(f => f.status === 'available').length,
    });
  }
});

module.exports = router;