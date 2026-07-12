import { ApiKeyRepository } from "./src/repositories";
const repo = new ApiKeyRepository();
repo.findByUserId("user_2kI0FzF43H9oN2wE8j7d3qEwB8z").then(console.log).catch(console.error).finally(() => process.exit());
