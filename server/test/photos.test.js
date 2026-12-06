import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { trails } from '../src/data/trails.js';

// Every trail must have a real photo with a complete credit (the licences require one), and
// the optimised files the client serves must exist.
const publicDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../client/public');
const OPEN_LICENCE = /^(CC0|CC BY(-SA)? \d\.\d|Public domain)$/;

describe('trail photos', () => {
  for (const trail of trails) {
    it(`${trail.slug} has a credited photo and its files`, () => {
      const { photo } = trail;
      assert.ok(photo, 'photo is missing');
      assert.equal(photo.src, `/photos/${trail.slug}`);
      assert.ok(photo.alt.length > 15, 'alt text should describe the photo');
      assert.ok(photo.author.trim(), 'author is required for the credit');
      assert.match(photo.license, OPEN_LICENCE);
      assert.match(photo.sourceUrl, /^https:\/\/commons\.wikimedia\.org\/wiki\/File:/);
      for (const width of [640, 1280, 1920]) {
        const file = path.join(publicDir, `${photo.src}-${width}.webp`);
        assert.ok(fs.existsSync(file), `missing ${file}`);
      }
    });
  }
});
