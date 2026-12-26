import { existsSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import type { Lang } from './i18n.ts';

export interface Guild { channelId: string; lang: Lang; roleId?: string; sent: number[] }

export class Store {
  path: string;
  guilds: Record<string, Guild> = {};

  constructor(path: string) {
    this.path = path;
    if (existsSync(path)) this.guilds = JSON.parse(readFileSync(path, 'utf8'));
  }

  save(): void {
    writeFileSync(`${this.path}.tmp`, JSON.stringify(this.guilds));
    renameSync(`${this.path}.tmp`, this.path);
  }
}
