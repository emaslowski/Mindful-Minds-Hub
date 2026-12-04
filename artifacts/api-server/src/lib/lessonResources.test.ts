import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  FOLDERS,
  GRADES,
  UNITS,
  contentTypeFor,
  folderTitle,
  lessonFolder,
  parseFilename,
  parseFolder,
  parseGrades,
  programSection,
  unitSections,
} from './lessonResources';

describe('lesson resources library', () => {
  it('knows four grades, four units of an introduction plus thirteen lessons, and the program manual', () => {
    assert.deepEqual(GRADES, [3, 4, 5, 6]);
    assert.equal(UNITS.length, 4);
    for (const u of UNITS) assert.equal(u.lessons.length, 14);
    assert.equal(FOLDERS.length, 4 * (1 + 4 * 15));
    assert.equal(FOLDERS[0], 'grade-3/program/manual');
    assert.equal(FOLDERS[1], 'grade-3/unit-1/unit');
    assert.equal(FOLDERS[2], 'grade-3/unit-1/lesson-00');
    assert.equal(lessonFolder(3), 'lesson-03');
    assert.equal(unitSections(5, 2).length, 15);
    assert.equal(unitSections(5, 2)[14], 'grade-5/unit-2/lesson-13');
    assert.equal(programSection(6), 'grade-6/program/manual');
  });

  it('parses folders and rejects anything the library does not know', () => {
    assert.deepEqual(parseFolder('grade-5/unit-3/lesson-02'), { grade: 5, unit: 3, section: 'lesson-02' });
    assert.deepEqual(parseFolder('grade-4/unit-1/unit'), { grade: 4, unit: 1, section: 'unit' });
    assert.deepEqual(parseFolder('grade-3/program/manual'), { grade: 3, unit: null, section: 'manual' });
    assert.equal(parseFolder('grade-7/unit-1/unit'), null);
    assert.equal(parseFolder('grade-5/unit-5/unit'), null);
    assert.equal(parseFolder('grade-5/unit-1/lesson-14'), null);
    assert.equal(parseFolder('grade-5/unit-1/lesson-7'), null);
    assert.equal(parseFolder('unit'), null);
    assert.equal(parseFolder('lesson-03'), null);
    assert.equal(parseFolder('../secrets'), null);
    assert.equal(parseFolder(42), null);
  });

  it('titles folders by unit and lesson', () => {
    assert.equal(folderTitle('grade-5/unit-1/lesson-00'), 'Introduction: Welcome to The Brightside Wellness Project');
    assert.equal(folderTitle('grade-5/unit-1/lesson-01'), 'Lesson 1.1: Website Detectives');
    assert.equal(folderTitle('grade-3/unit-3/lesson-02'), 'Lesson 3.2: Many Kinds of Brains and Bodies');
    assert.equal(folderTitle('grade-6/unit-4/lesson-13'), 'Lesson 4.13: Pass the Torch: Spiral Review and Handoff');
    assert.equal(folderTitle('grade-6/unit-2/unit'), 'Whole unit');
    assert.equal(folderTitle('grade-6/program/manual'), 'Whole program');
  });

  it('reads the grades a school bought, and gives a district every grade', () => {
    assert.deepEqual(parseGrades('3,5'), [3, 5]);
    assert.deepEqual(parseGrades('5, 3, 5'), [3, 5]);
    assert.deepEqual(parseGrades([6, 4]), [4, 6]);
    assert.deepEqual(parseGrades(''), [3, 4, 5, 6]);
    assert.deepEqual(parseGrades(undefined), [3, 4, 5, 6]);
    assert.deepEqual(parseGrades('9'), [3, 4, 5, 6]);
  });

  it('accepts friendly file names and rejects anything that could escape the folder', () => {
    assert.equal(parseFilename('Lesson 03 - Teacher printables.pdf'), 'Lesson 03 - Teacher printables.pdf');
    assert.equal(parseFilename('  Student   Workbook (editable).pptx '), 'Student Workbook (editable).pptx');
    assert.equal(parseFilename('notes.txt'), null);
    assert.equal(parseFilename('../../etc/passwd.pdf'), null);
    assert.equal(parseFilename('a/b.pdf'), null);
    assert.equal(parseFilename('.hidden.pdf'), null);
    assert.equal(parseFilename('x'.repeat(130) + '.pdf'), null);
    assert.equal(parseFilename('bad\u0000name.pdf'), null);
    assert.equal(parseFilename(42), null);
  });

  it('maps extensions to content types', () => {
    assert.equal(contentTypeFor('Pages.PDF'), 'application/pdf');
    assert.equal(contentTypeFor('deck.pptx'), 'application/vnd.openxmlformats-officedocument.presentationml.presentation');
    assert.equal(contentTypeFor('mystery.bin'), 'application/octet-stream');
  });
});
