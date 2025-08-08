// src/package/package.service.ts
import { Injectable } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class PackageService {
  private readonly packagePath = path.join(__dirname, '../../../package.json');

  // Method to get the current version
  getVersion(): string {
    try {
      const packageJson = JSON.parse(fs.readFileSync(this.packagePath, 'utf-8'));
      return packageJson.version;
    } catch (error) {
      throw new Error('Error reading package.json: ' + error.message);
    }
  }
}
