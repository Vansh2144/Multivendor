import { PrismaClient } from '@prisma/client';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Set up SQLite copy to /tmp for Vercel / serverless deployments
if (process.env.VERCEL || process.env.NODE_ENV === 'production') {
  const dbDir = '/tmp';
  const dbPath = path.join(dbDir, 'dev.db');
  
  if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
  }
  
  if (!fs.existsSync(dbPath)) {
    const possiblePaths = [
      path.join(process.cwd(), 'backend', 'prisma', 'dev.db'),
      path.join(process.cwd(), 'prisma', 'dev.db'),
      path.resolve(__dirname, '..', '..', 'prisma', 'dev.db')
    ];
    
    let copied = false;
    for (const sourcePath of possiblePaths) {
      if (fs.existsSync(sourcePath)) {
        try {
          fs.copyFileSync(sourcePath, dbPath);
          console.log(`Successfully copied dev.db from ${sourcePath} to ${dbPath}`);
          copied = true;
          break;
        } catch (err) {
          console.error(`Failed to copy dev.db from ${sourcePath}:`, err);
        }
      }
    }
    
    if (!copied) {
      console.error('Could not find or copy seed dev.db to /tmp/dev.db');
    }
  }
  
  // Dynamically configure DATABASE_URL for Prisma client to use /tmp/dev.db
  process.env.DATABASE_URL = `file:${dbPath}`;
}

const prisma = new PrismaClient();

export default prisma;

