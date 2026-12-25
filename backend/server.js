import "dotenv/config";
import connectDB from "./config/db.js";
import app from "./app.js";
import { validateAuthConfig } from "./config/auth.js";

validateAuthConfig();
await connectDB();

const port = process.env.PORT || 5000;
app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});
