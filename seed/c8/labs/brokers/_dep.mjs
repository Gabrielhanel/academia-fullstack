// Carrega amqplib e kafkajs de um diretório fora do repositório: BRK_DIR=<pasta com node_modules> (npm i amqplib@2.4.2 kafkajs@2.2.4).
import { createRequire } from 'node:module';
import { join } from 'node:path';
const req = createRequire(join(process.env.BRK_DIR || process.cwd(), 'package.json'));
export const amqp = () => req('amqplib');
export const kafkajs = () => req('kafkajs');
export const ms = (t0) => Number(process.hrtime.bigint() - t0) / 1e6;
export const dorme = (n) => new Promise((r) => setTimeout(r, n));
export const med = (a) => { const s = [...a].sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };
export const sh = (c) => import('node:child_process').then(({ execSync }) => execSync(c, { encoding: 'utf8' }).trim());
export const pg = () => req('pg');
export const ws = () => req('ws');
