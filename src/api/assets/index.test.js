/* global describe, it */
import fs from 'fs';
import path from 'path';
import sharp from 'sharp';
import { expect } from '../../../test/setup';
import { resizeThumbnail } from './index';

const fixture = (name) => fs.readFileSync(path.join(__dirname, 'fixtures', name));

describe('assets/index - resizeThumbnail', () => {
  it('resizes an oversized (1200x800) jpg to fit within 640x360, output png, aspect preserved', async () => {
    const input = fixture('oversized-1200x800.jpg');
    const output = await resizeThumbnail(input);
    const meta = await sharp(output).metadata();

    expect(meta.format).to.equal('png');
    expect(meta.width).to.be.at.most(640);
    expect(meta.height).to.be.at.most(360);
    // aspect ratio preserved (1200/800 = 1.5)
    expect(meta.width / meta.height).to.be.closeTo(1200 / 800, 0.01);
  });

  it('does not upscale a small (200x100) png (withoutEnlargement)', async () => {
    const input = fixture('small-200x100.png');
    const output = await resizeThumbnail(input);
    const meta = await sharp(output).metadata();

    expect(meta.width).to.equal(200);
    expect(meta.height).to.equal(100);
  });

  it('guards fit:inside for a portrait (300x900) image — height caps at 360, width shrinks below 640', async () => {
    const input = fixture('portrait-300x900.jpg');
    const output = await resizeThumbnail(input);
    const meta = await sharp(output).metadata();

    expect(meta.height).to.equal(360);
    expect(meta.width).to.be.below(640);
  });

  it('converts jpeg input to png output', async () => {
    const input = fixture('oversized-1200x800.jpg');
    const output = await resizeThumbnail(input);
    const meta = await sharp(output).metadata();

    expect(meta.format).to.equal('png');
  });

  it('resolves with a Buffer', async () => {
    const input = fixture('small-200x100.png');
    const output = await resizeThumbnail(input);

    expect(Buffer.isBuffer(output)).to.equal(true);
  });

  it('rejects with an Error for non-image bytes', async () => {
    const input = Buffer.from('this is definitely not an image');
    let caught = null;

    try {
      await resizeThumbnail(input);
    } catch (e) {
      caught = e;
    }

    expect(caught).to.be.an('error');
  });

  it('reports sharp.versions.vips as a tripwire that sharp installed correctly on this Node version', () => {
    expect(sharp.versions.vips).to.be.a('string');
    expect(sharp.versions.vips.length).to.be.above(0);
  });
});
