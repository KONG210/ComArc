const test = require('node:test');
const assert = require('node:assert/strict');
const quiz = require('../content/quiz/arch.json');

test('every OS lecture has a usable question bank, including L6 and L7', () => {
 for (let lecture = 1; lecture <= 7; lecture++) {
  assert.ok(Array.isArray(quiz[`os-${lecture}`]), `missing os-${lecture} question bank`);
  assert.ok(quiz[`os-${lecture}`].length > 0, `empty os-${lecture} question bank`);
 }
 assert.equal(quiz['os-6'].length, 14);
 assert.equal(quiz['os-7'].length, 16);
 assert.ok(Array.isArray(quiz['arch-8']) && quiz['arch-8'].length > 0, 'retain the architecture bank');
});

test('questions render four distinct choices and aligned feedback for every answer', () => {
 for (const [chapter, questions] of Object.entries(quiz)) {
  const prompts = new Set();
  for (const [index, question] of questions.entries()) {
   const label = `${chapter}:${index}`;
   assert.equal(typeof question.q, 'string', `${label}: prompt`);
   assert.ok(question.q.trim(), `${label}: empty prompt`);
   assert.ok(!prompts.has(question.q.trim()), `${label}: duplicate prompt`);
   prompts.add(question.q.trim());
   assert.ok(Array.isArray(question.c), `${label}: choices`);
   assert.equal(question.c.length, 4, `${label}: four choices`);
   assert.equal(new Set(question.c.map(choice => choice.trim())).size, 4, `${label}: unique choices`);
   assert.ok(question.c.every(choice => typeof choice === 'string' && choice.trim()), `${label}: nonempty choices`);
   assert.ok(Number.isInteger(question.a) && question.a >= 0 && question.a < 4, `${label}: answer index`);
   assert.ok(Array.isArray(question.why), `${label}: feedback`);
   assert.equal(question.why.length, question.c.length, `${label}: feedback for each choice`);
   assert.ok(question.why.every(reason => typeof reason === 'string' && reason.trim()), `${label}: nonempty feedback`);
  }
 }
});

test('L6 calculation answers match independently checked disk and storage examples', () => {
 assert.ok(Array.isArray(quiz['os-6']), 'missing os-6 question bank');
 const examples = [
  ['FCFS', '130 cylinders'],
  ['SSTF', '110 cylinders'],
  ['SCAN', '328 cylinders'],
  ['1 GiB', '8 blocks'],
  ['list block', '255 ช่อง'],
  ['10,000 blocks', '2 blocks']
 ];
 for (const [marker, expected] of examples) {
  const question = quiz['os-6'].find(item => item.q.includes(marker));
  assert.ok(question, `missing calculation example: ${marker}`);
  assert.equal(question.c[question.a], expected, `${marker}: selected answer`);
 }
});
