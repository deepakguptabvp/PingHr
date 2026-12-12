import "dotenv/config";
import { createApp } from "./app.js";
import { ENV } from "./config/env.js";

const app = createApp();
app.listen(ENV.PORT, () => {
  console.log(`PingHR Phase 2 server running on http://localhost:${ENV.PORT}`);
});
