import test from 'node:test';
import assert from 'node:assert/strict';
import { fileKind, groupFiles, savePendingFiles, consumePendingFiles, targetFor, outputForFormat } from '../src/features/site/image-handoff.js';
import { inspectDocxZip, validateWordFile, WORD_LIMITS } from '../src/features/word-converter/render.js';

test('file routing accepts common Word MIME types and extension-only files', () => {
  const files = [new File(['a'], 'SCAN.PDF'), new File(['b'], 'photo.JPG'), new File(['c'], 'LETTER.DOC'), new File(['d'], 'report.docx'), new File(['e'], 'notes.txt')];
  assert.deepEqual(files.map(fileKind), ['pdf', 'image', 'word', 'word', null]);
  const grouped = groupFiles(files);
  assert.equal(grouped.word.length, 2); assert.equal(grouped.unsupported.length, 1);
  assert.equal(fileKind({ name: 'unnamed', type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' }), 'word');
});

test('blocked transfer storage rejects saving; consuming missing data stays recoverable', async () => {
  await assert.rejects(savePendingFiles('pdf', [new File(['a'], 'doc.pdf')]), /storage/);
  assert.deepEqual(await consumePendingFiles('pdf'), []);
});

test('Word limits reject empty, oversized, malformed and expanded ZIP bombs before rendering', () => {
  assert.throws(() => validateWordFile({ size: 0 }), /empty/);
  assert.throws(() => validateWordFile({ size: WORD_LIMITS.fileBytes + 1 }), /20 MB/);
  assert.throws(() => inspectDocxZip(new Uint8Array([0, 1, 2])), /valid DOCX/);
  const zip = new Uint8Array(68), view = new DataView(zip.buffer);
  view.setUint32(46, 0x06054b50, true); view.setUint16(56, 1, true); view.setUint32(58, 46, true); view.setUint32(0, 0x02014b50, true); view.setUint32(24, WORD_LIMITS.expandedBytes + 1, true);
  assert.throws(() => inspectDocxZip(zip), /80 MB/);
  view.setUint32(24, 80, true); assert.deepEqual(inspectDocxZip(zip), { expanded: 80, count: 1 });
  view.setUint32(24, 0xffffffff, true); assert.throws(() => inspectDocxZip(zip), /ZIP64/);
});

test('legacy and PMD file routing preserves the chosen reverse output',()=>{
  assert.deepEqual(['A.PMD','B.PM6','C.P65'].map(name=>fileKind(new File(['a'],name))),['pmd','pm6','p65']);
  for(const kind of ['pmd','pm6','p65']){
    assert.equal(targetFor(kind,'pdf').path,`/${kind}-to-pdf-converter/`);
    assert.equal(targetFor(kind,'word').path,`/${kind}-to-word-doc-docx-converter/`);
    assert.equal(targetFor(kind,'image').path,`/${kind}-to-image-jpg-png-svg-converter/`);
  }
  assert.equal(outputForFormat('docx-text'),'word');assert.equal(outputForFormat('tiff'),'image');assert.equal(outputForFormat('pdf'),'pdf');
});
