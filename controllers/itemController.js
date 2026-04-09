const Item = require("../models/Item");

exports.createItem = async (req, res) => {
  try {
    const { name, price } = req.body;

    const image = req.file
      ? `/uploads/${req.file.filename}`
      : "";

    const item = await Item.create({
      name,
      price,
      image,
    });

    res.json(item);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};


exports.getItems = async (req, res) => {
  const items = await Item.find();
  res.json(items);
};

exports.deleteItem = async (req, res) => {
  try {
    const item = await Item.findByIdAndDelete(req.params.id);
    if (!item) {
      return res.status(404).json({ message: "item not found" });
    }
    res.status(200).json({ message: "item deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
