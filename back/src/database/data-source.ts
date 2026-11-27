import 'reflect-metadata';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { DataSource } from 'typeorm';
import { validateEnv } from '../config/env.validation';
import { buildDataSourceOptions } from './typeorm.config';

const envFile = join(__dirname, '..', '..', '.env');
if (existsSync(envFile)) {
  process.loadEnvFile(envFile);
}

export default new DataSource({
  ...buildDataSourceOptions(validateEnv(process.env)),
  migrations: [join(__dirname, 'migrations', '*.{ts,js}')],
});
