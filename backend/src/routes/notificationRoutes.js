const express = require("express");

const protect = require("../middleware/authMiddleware");

const {
  getMyNotifications,
  getUnreadNotifications,
  markNotificationAsRead
} = require("../controllers/notificationController");

const router = express.Router();

router.get(
  "/",
  protect,
  getMyNotifications
);

router.get(
  "/unread",
  protect,
  getUnreadNotifications
);

router.patch(
  "/:notificationId/read",
  protect,
  markNotificationAsRead
);

module.exports = router;