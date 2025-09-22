const app = require("./src/app");
const connect_db = require("./src/db/db");
const dotenv = require('dotenv');
const PORT = process.env.PORT || 3000;
dotenv.config();
app.get("/", (req, res) => {
  res.json({
    message: "We created the server",
  });
});

connect_db();
app.listen(PORT, () => {
  console.log(`Server listening on ${PORT}`)
});
