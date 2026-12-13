require("dotenv").config();
const express = require("express");
const multer = require("multer");
const dbConnect = require("./config/db");
const {
  registrationController,
  loginController,
} = require("./controllers/authController");
const adminMiddleware = require("./middleware/authMiddleware");
const {
  categoryController,
  todoController,
} = require("./controllers/appControllers");

const app = express();

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "./uploads");
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + "-" + file.originalname);
  },
});

const upload = multer({ storage: storage });

app.use(express.json());
app.use("/uploads", express.static("uploads"));

// registration route
app.post("/registration", registrationController);
app.post("/login", loginController);

//  route
app.post("/create/category", adminMiddleware, categoryController);
app.post(
  "/create/todo",
  adminMiddleware,
  upload.single("photo"),
  todoController,
);

let port = process.env.PORT || 5000;

let startServer = async () => {
  await dbConnect();

  app.listen(port, () => {
    console.log("Server running.");
  });
};

startServer();
