import express from "express";
import authRoutes from "./routes/authRoutes.js";
import authMiddleware from "./middleware/authMiddleware.js";
import contactRoutes from "./routes/contactRoutes.js";

const app = express();

const PORT = process.env.PORT || 5003;

//Middleware
app.use(express.json());

//Routes
app.use("/auth", authRoutes);
app.use("/contacts", authMiddleware, contactRoutes);

app.listen(PORT, () => {
  console.log(`Server listen on port: ${PORT}`);
});
