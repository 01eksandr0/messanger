import { defineConfig } from 'drizzle-kit';
process.loadEnvFile();

export default defineConfig({
  out: './drizzle',
  schema: './src/modules/**/*.schema.ts',
  dialect: 'postgresql',
  dbCredentials: {
    url: process.env.DATABASE_URL!,
  },
});
