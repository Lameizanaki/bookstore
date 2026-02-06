import path from "path";
import dotenv from "dotenv";

// ✅ Force-load backend/.env using the current working directory
dotenv.config({ path: path.resolve(process.cwd(), ".env") });

export function mustGetEnv(name: string) {
  const v = process.env[name];
  if (!v || v.trim() === "") {
    throw new Error(`❌ Missing env: ${name}. Check backend/.env (must be in the same folder as package.json)`);
  }
  return v;
}
