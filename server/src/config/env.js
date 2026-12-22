import dotenv from 'dotenv';
import zod from 'zod';

dotenv.config();

const envSchema = zod.object({
  PORT: zod.string().default('3001'),
  NODE_ENV: zod.enum(['development', 'production', 'test']).default('development'),
  MONGODB_URI: zod.string().url(),
  JWT_SECRET: zod.string().min(20),
  JWT_EXPIRES_IN: zod.string().default('7d'),
  SEED_DEMO_PASSWORD: zod.string().default('demo123')
});

const validatedEnv = envSchema.safeParse(process.env);

if (!validatedEnv.success) {
  console.error('❌ Invalid environment variables:');
  validatedEnv.error.errors.forEach((err) => {
    console.error(`  - ${err.path.join('.')}: ${err.message}`);
  });
  process.exit(1);
}

export default validatedEnv.data;
