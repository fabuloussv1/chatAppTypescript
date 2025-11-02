require("dotenv").config();
const express = require("express");
// const { pageNotFound } = require("./src/messages")
const app = express();
const port = process.env.APP_PORT || 3306;
const bodyParser = require("body-parser");
const swaggerUi = require("swagger-ui-express");
const swaggerJsdoc = require("swagger-jsdoc");
const cors = require("cors");
const { pageNotFound } = require("../Gallery611Dev/src/messages");
const userRoute = require("../Gallery611Dev/src/routes/userRoute");

const event = require("../Gallery611Dev/src/routes/event");

// const corsOptions = {
//   origin: ["http://localhost:3000", "http://localhost:5173"],
//   credentials: true,
//   exposedHeaders: ["Content-Type", "Authorization"],
//   methods: "GET,PUT,PATCH,POST,DELETE",
// };

// app.use(cors(corsOptions));
app.use(bodyParser.json());
app.use(express.json());
app.use("/api/v1/users", userRoute);
app.use("/api/v1/event",event)

// const options = {
//   definition: {
//     openapi: "3.0.0",
//     info: {
//       title: "Gallery611",
//       version: "1.0.0",
//     },
//     servers: [
//       {
//         url: `http://localhost:${port}/api/v1`,
//         description: "",
//       },
//     ],
//   },
//   apis: ["./index.js", "./src/routes/*.js"],
// };
// const specs = swaggerJsdoc(options);

// app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(specs));

// app.use("/api/v1/user", userRoutes)

/**
 * @openapi
 * /:
 *   get:
 *     description: Welcome!
 *     responses:
 *       200:
 *         description: Returns a mysterious string.
 */
app.get("/", (req, res) => {
  res.status(200).json({
    message: "Welcome to the API",
  });
});
// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});
app.use((req, res) => {
  res.status(404).json({
    message: pageNotFound,
  });
});


app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});
