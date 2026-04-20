import { promises as fs } from "fs";
import path from "path";

const storeDirectory = path.join(process.cwd(), "data", "app-store");

async function ensureStoreDirectory() {
  await fs.mkdir(storeDirectory, { recursive: true });
}

export async function readStoreFile<T>(fileName: string, fallback: T): Promise<T> {
  await ensureStoreDirectory();
  const filePath = path.join(storeDirectory, fileName);

  try {
    const content = await fs.readFile(filePath, "utf8");
    return JSON.parse(content) as T;
  } catch {
    return fallback;
  }
}

export async function writeStoreFile<T>(fileName: string, value: T) {
  await ensureStoreDirectory();
  const filePath = path.join(storeDirectory, fileName);
  await fs.writeFile(filePath, JSON.stringify(value, null, 2), "utf8");
}
