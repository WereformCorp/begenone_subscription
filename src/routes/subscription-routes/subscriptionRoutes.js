const express = require("express");
const { getSubscriptions } = require("../../controllers/getSubscriptions");
const { getOneSubscription } = require("../../controllers/getOneSubscription");

const router = express.Router({ mergeParams: true });

router.route("/").get(getSubscriptions);

router.route("/:id").get(getOneSubscription);

module.exports = router;
