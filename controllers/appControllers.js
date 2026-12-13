const Category = require("../models/categoryModel");
const Todo = require("../models/todoModel");

const categoryController = async (req, res) => {
  let { catName, color, description, owner } = req.body;

  if (!catName || !owner) {
    return res.status(400).json({
      success: false,
      message: "CatName & owner are required",
    });
  }

  let existingCategory = await Category.findOne({ catName });

  if (existingCategory) {
    return res.status(400).json({
      success: false,
      message: "This category already exist",
    });
  }

  await Category.create({
    catName,
    color,
    description,
    owner,
  });

  return res.status(200).json({
    success: true,
    message: "Category created",
  });
};

// create todo controller
const todoController = async (req, res) => {
  let { title, description, date, priority, checklist, category, owner } =
    req.body;

  if (!title || !category || !owner) {
    return res.status(400).json({
      success: false,
      message: "Title, CatName & owner are required",
    });
  }

  await Todo.create({
    title,
    description,
    date,
    priority,
    checklist,
    category,
    owner,
    image: req.file.path,
  });

  return res.status(200).json({
    success: true,
    message: "Todo created successfully",
  });
};

module.exports = { categoryController, todoController };
