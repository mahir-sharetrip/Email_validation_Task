import express from "express"
import { emailDomainGuard } from "./email_validaiton.js"
import {validateSignup} from "./joi_validation.js"

const app = express();

// Load .env into process.env. Variables already set on the machine take priority.
process.loadEnvFile();
const port = process.env.PORT || 3000;

app.use(express.json());
app.post("/signup",validateSignup ,emailDomainGuard, (req, res) => {
  res.status(201).json({ email: req.body.email.trim() })
})

app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});
