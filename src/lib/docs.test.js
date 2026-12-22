import { describe, expect, it } from 'vitest';
import { DOCS_DEFAULT_SECTION, DOCS_SECTIONS } from './docs';

describe('in-app documentation content', () => {
  it('defines unique sections with required fields', () => {
    const ids = DOCS_SECTIONS.map((section) => section.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(DOCS_DEFAULT_SECTION).toBe(ids[0]);

    for (const section of DOCS_SECTIONS) {
      expect(section.label.length).toBeGreaterThan(0);
      expect(section.icon.length).toBeGreaterThan(0);
      expect(section.title.length).toBeGreaterThan(0);
      expect(section.intro.length).toBeGreaterThan(0);
      expect(section.blocks.length).toBeGreaterThan(0);
    }
  });

  it('only uses supported block types with complete payloads', () => {
    const supported = new Set(['steps', 'list', 'table', 'note', 'faq']);
    for (const section of DOCS_SECTIONS) {
      for (const block of section.blocks) {
        expect(supported.has(block.type)).toBe(true);
        if (block.type === 'steps' || block.type === 'list') {
          expect(block.items.length).toBeGreaterThan(0);
          expect(block.items.every((item) => item.title && item.body)).toBe(true);
        }
        if (block.type === 'table') {
          expect(block.columns.length).toBeGreaterThan(0);
          expect(block.rows.every((row) => row.length === block.columns.length)).toBe(
            true,
          );
        }
        if (block.type === 'note') {
          expect(block.title && block.body).toBeTruthy();
        }
        if (block.type === 'faq') {
          expect(block.items.every((item) => item.question && item.answer)).toBe(
            true,
          );
        }
      }
    }
  });

  it('covers the welcome tour topics and header placeholders', () => {
    const raw = JSON.stringify(DOCS_SECTIONS);
    for (const placeholder of [
      '{scriptCount}',
      '{inlineCount}',
      '{externalCount}',
      '{date}',
      '{org}',
    ]) {
      expect(raw).toContain(placeholder);
    }
    for (const topic of [
      'Quick start',
      'Sources & extraction',
      'Snippet library',
      'Live preview',
      'Merge & bundle rules',
      'Validate, copy & export',
      'Settings & customization',
      'Privacy & security',
      'FAQ',
    ]) {
      expect(raw).toContain(topic);
    }
  });

  it('documents every section icon key', () => {
    const keys = DOCS_SECTIONS.map((section) => section.icon);
    expect(keys).toEqual([
      'rocket',
      'upload',
      'books',
      'eye',
      'layers',
      'shield',
      'sliders',
      'lock',
      'question',
    ]);
  });
});
