const express = require('express');
const {
  getDashboard,
  updateProfile,
  changePassword,
  toggleFavourite,
} = require('../controllers/userController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use(protect);
router.get('/dashboard', getDashboard);
router.put('/profile', updateProfile);
router.put('/password', changePassword);
router.post('/favourites/:slug', toggleFavourite);

module.exports = router;
