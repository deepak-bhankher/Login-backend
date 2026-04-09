const express = require("express");
const router = express.Router();
const upload = require("../config/multer");

const {
  createItem,
  getItems,
  deleteItem,
} = require("../controllers/itemController");

router.post("/create", upload.single("image"), createItem);
router.get("/", getItems);
router.delete("/:id", deleteItem);

module.exports = router;
