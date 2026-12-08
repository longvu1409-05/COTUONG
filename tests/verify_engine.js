'use strict';

var assert = require('assert');
var XQ = require('../js/constants.js');
require('../js/engine.js');
require('../js/ai.js');
require('../js/lessons.js');
require('../js/openings.js');
require('../js/puzzles.js');

var passed = 0;
function test(name, fn) {
  try {
    fn();
    passed++;
    console.log('  [PASS] ' + name);
  } catch (err) {
    console.error('  [FAIL] ' + name + ': ' + err.message);
    process.exitCode = 1;
  }
}

console.log('=== 1. Core Xiangqi Rules Tests ===');

test('Initial board setup & total 32 pieces', function () {
  var b = XQ.createInitialBoard();
  var count = 0;
  for (var r = 0; r < 10; r++) {
    for (var c = 0; c < 9; c++) {
      if (b[r][c]) count++;
    }
  }
  assert.strictEqual(count, 32);
  assert.strictEqual(XQ.getAllLegalMoves(b, 'r').length, 44);
  assert.strictEqual(XQ.getAllLegalMoves(b, 'b').length, 44);
});

test('General inside Palace & Flying General rule', function () {
  var b = XQ.parseBoard([
    '....k....',
    '.........',
    '.........',
    '....P....',
    '.........',
    '.........',
    '.........',
    '.........',
    '.........',
    '....K....'
  ]);
  // Red Pawn at [3,4] cannot move sideways? It HAS crossed river, wait:
  // If Red Pawn moves [3,4] -> [3,3], Generals face each other! Must be ILLEGAL!
  assert.strictEqual(XQ.isMoveLegal(b, 3, 4, 3, 3), null);
  var exp = XQ.explainMoveRule(b, 3, 4, 3, 3);
  assert.strictEqual(exp.legal, false);
  assert.strictEqual(exp.reasonCode, 'FLYING_GENERAL');
  // Red Pawn CAN move forward [3,4] -> [2,4] (stays on col 4)
  assert.ok(XQ.isMoveLegal(b, 3, 4, 2, 4));
  // Red General cannot leave palace [9,4] -> [9,3] is inside, [9,2] would be outside; [9,3] -> [9,2] illegal
  var b2 = XQ.parseBoard([
    '...k.....',
    '.........',
    '.........',
    '.........',
    '.........',
    '.........',
    '.........',
    '.........',
    '.........',
    '...K.....'
  ]);
  // Facing already! Try Red K at [9,3] and Black K at [0,5]
  b2 = XQ.parseBoard([
    '.....k...',
    '.........',
    '.........',
    '.........',
    '.........',
    '.........',
    '.........',
    '.........',
    '.........',
    '...K.....'
  ]);
  assert.strictEqual(XQ.isMoveLegal(b2, 9, 3, 9, 2), null);
  assert.strictEqual(XQ.explainMoveRule(b2, 9, 3, 9, 2).reasonCode, 'OUT_OF_PALACE');
});

test('Horse leg blocking (Cản chân Mã)', function () {
  var b = XQ.parseBoard([
    '....k....',
    '.........',
    '.........',
    '....p....',
    '....H....',
    '.........',
    '.........',
    '.........',
    '.........',
    '...K.....'
  ]);
  // Horse at [4,4] is blocked upwards by [3,4]
  assert.strictEqual(XQ.isMoveLegal(b, 4, 4, 2, 3), null);
  assert.strictEqual(XQ.isMoveLegal(b, 4, 4, 2, 5), null);
  var exp = XQ.explainMoveRule(b, 4, 4, 2, 3);
  assert.strictEqual(exp.reasonCode, 'HORSE_BLOCKED');
  // Sideways & downward legs are free
  assert.ok(XQ.isMoveLegal(b, 4, 4, 3, 2));
  assert.ok(XQ.isMoveLegal(b, 4, 4, 6, 3));
});

test('Elephant river restriction & eye blocking (Cản mắt Tượng)', function () {
  var b = XQ.parseBoard([
    '....k....',
    '.........',
    '.........',
    '.........',
    '.........',
    '..E......',
    '...p.....',
    '.........',
    '.........',
    '...K.....'
  ]);
  // Elephant at [5,2] cannot cross river to [3,0] or [3,4]
  assert.strictEqual(XQ.isMoveLegal(b, 5, 2, 3, 4), null);
  assert.strictEqual(XQ.explainMoveRule(b, 5, 2, 3, 4).reasonCode, 'ELEPHANT_RIVER');
  // Eye [6,3] blocked for [7,4]
  assert.strictEqual(XQ.isMoveLegal(b, 5, 2, 7, 4), null);
  assert.strictEqual(XQ.explainMoveRule(b, 5, 2, 7, 4).reasonCode, 'ELEPHANT_BLOCKED');
  // [7,0] is free
  assert.ok(XQ.isMoveLegal(b, 5, 2, 7, 0));
});

test('Cannon screen capture vs non-capture move (Ngòi Pháo)', function () {
  var b = XQ.parseBoard([
    '....k....',
    '.........',
    '....p....',
    '.........',
    '....P....',
    '.........',
    '....C....',
    '.........',
    '.........',
    '...K.....'
  ]);
  // Cannon [6,4] cannot move to empty [3,4] by jumping [4,4]
  assert.strictEqual(XQ.isMoveLegal(b, 6, 4, 3, 4), null);
  assert.strictEqual(XQ.explainMoveRule(b, 6, 4, 3, 4).reasonCode, 'CANNON_NO_JUMP_MOVE');
  // Cannon [6,4] CAN capture [2,4] jumping over [4,4]
  assert.ok(XQ.isMoveLegal(b, 6, 4, 2, 4));
  // Cannon [6,4] CANNOT capture [0,4] because 2 pieces ([4,4] and [2,4]) are in between
  assert.strictEqual(XQ.isMoveLegal(b, 6, 4, 0, 4), null);
  assert.strictEqual(XQ.explainMoveRule(b, 6, 4, 0, 4).reasonCode, 'CANNON_TOO_MANY_SCREENS');
});

test('Pawn movement before and after river', function () {
  var b = XQ.parseBoard([
    '....k....',
    '.........',
    '.........',
    '.........',
    '..P......',
    '......P..',
    '.........',
    '.........',
    '.........',
    '...K.....'
  ]);
  // [5,6] before river: only forward [4,6], no sideways [5,5], no backward [6,6]
  assert.ok(XQ.isMoveLegal(b, 5, 6, 4, 6));
  assert.strictEqual(XQ.isMoveLegal(b, 5, 6, 5, 5), null);
  assert.strictEqual(XQ.explainMoveRule(b, 5, 6, 5, 5).reasonCode, 'PAWN_BEFORE_RIVER');
  assert.strictEqual(XQ.explainMoveRule(b, 5, 6, 6, 6).reasonCode, 'PAWN_NO_BACKWARD');
  // [4,2] across river: forward and sideways allowed, backward forbidden
  assert.ok(XQ.isMoveLegal(b, 4, 2, 3, 2));
  assert.ok(XQ.isMoveLegal(b, 4, 2, 4, 1));
  assert.ok(XQ.isMoveLegal(b, 4, 2, 4, 3));
  assert.strictEqual(XQ.isMoveLegal(b, 4, 2, 5, 2), null);
});

test('Stalemate (Hết nước đi) is a LOSS in Xiangqi', function () {
  var b = XQ.parseBoard([
    '...k.....',
    '........R',
    '.........',
    '.........',
    '.........',
    '.........',
    '.........',
    '.........',
    '.........',
    '....K....'
  ]);
  var st = XQ.getGameStatus(b, 'b');
  assert.strictEqual(st.status, 'stalemate');
  assert.strictEqual(st.inCheck, false);
  assert.strictEqual(st.winner, 'r');
});

test('Vietnamese move notation formatting', function () {
  var b = XQ.createInitialBoard();
  var fmt1 = XQ.formatMoveVietnamese(b, { from: [7, 7], to: [7, 4] });
  assert.strictEqual(fmt1.notation, 'P2-5');
  var fmt2 = XQ.formatMoveVietnamese(b, { from: [9, 1], to: [7, 2] });
  assert.strictEqual(fmt2.notation, 'M8.7');
  var fmt3 = XQ.formatMoveVietnamese(b, { from: [6, 2], to: [5, 2] });
  assert.strictEqual(fmt3.notation, 'B7.1');
});

console.log('\n=== 2. AI Engine Tests ===');

test('AI finds legal moves at all difficulties', function () {
  var b = XQ.createInitialBoard();
  ['easy', 'medium', 'hard'].forEach(function (diff) {
    var res = XQ.findBestMove(b, 'b', diff);
    assert.ok(res && res.move);
    assert.ok(XQ.isMoveLegal(b, res.move.from[0], res.move.from[1], res.move.to[0], res.move.to[1]));
  });
});

test('AI finds immediate winning mate/stalemate in 1', function () {
  var b = XQ.parseBoard([
    '...k.....',
    '........R',
    '.........',
    '.R.......',
    '.........',
    '.........',
    '.........',
    '.........',
    '.........',
    '....K....'
  ]);
  var res = XQ.findBestMove(b, 'r', 'medium');
  assert.ok(res && res.move);
  var next = XQ.applyMove(b, res.move);
  var st = XQ.getGameStatus(next, 'b');
  assert.ok(st.status === 'checkmate' || st.status === 'stalemate');
  assert.strictEqual(st.winner, 'r');
});

console.log('\n=== 3. All 16 Lessons Verification ===');

assert.strictEqual(XQ.LESSONS.length, 16, 'Expected 16 lessons');

XQ.LESSONS.forEach(function (lesson) {
  test('Lesson ' + lesson.id + ' (' + lesson.title + ')', function () {
    var board = XQ.parseBoard(lesson.initialBoard);
    var rk = XQ.findGeneral(board, 'r');
    var bk = XQ.findGeneral(board, 'b');
    assert.ok(rk && XQ.isInPalace(rk.r, rk.c, 'r'), 'Red King must be in Red Palace');
    assert.ok(bk && XQ.isInPalace(bk.r, bk.c, 'b'), 'Black King must be in Black Palace');
    assert.strictEqual(XQ.isGeneralsFacing(board), false, 'Generals must not face initially');
    assert.strictEqual(XQ.isInCheck(board, 'b'), false, 'Black must not already be in check on Red turn');

    assert.ok(lesson.tasks && lesson.tasks.length >= 1, 'Lesson must have tasks');
    lesson.tasks.forEach(function (task, idx) {
      var m = task.solutionMove;
      var legal = XQ.isMoveLegal(board, m.from[0], m.from[1], m.to[0], m.to[1]);
      assert.ok(legal, 'Task ' + idx + ' solutionMove must be legal');
      var after = XQ.applyMove(board, legal);
      var verdict = task.validate(board, legal, after);
      assert.strictEqual(verdict.ok, true, 'Task ' + idx + ' validate() must return ok=true: ' + verdict.message);
    });
  });
});

console.log('\n=== 4. All 6 Openings Verification ===');

assert.strictEqual(XQ.OPENINGS.length, 6, 'Expected 6 openings');

XQ.OPENINGS.forEach(function (op) {
  test('Opening ' + op.id + ' (' + op.name + ')', function () {
    var board = XQ.createInitialBoard();
    var turn = 'r';
    assert.ok(op.moves.length >= 6, 'Opening must have at least 6 plies');
    op.moves.forEach(function (mv, idx) {
      var p = board[mv.from[0]][mv.from[1]];
      assert.ok(p && p.side === turn, 'Ply ' + idx + ' piece side mismatch');
      var legal = XQ.isMoveLegal(board, mv.from[0], mv.from[1], mv.to[0], mv.to[1]);
      assert.ok(legal, 'Ply ' + idx + ' move must be legal');
      board = XQ.applyMove(board, legal);
      turn = XQ.oppositeSide(turn);
    });
  });
});

console.log('\n=== 5. All 12 Puzzles Verification ===');

assert.strictEqual(XQ.PUZZLES.length, 12, 'Expected 12 puzzles');

XQ.PUZZLES.forEach(function (pz) {
  test('Puzzle ' + pz.id + ' (' + pz.title + ')', function () {
    var board = XQ.parseBoard(pz.board);
    var rk = XQ.findGeneral(board, 'r');
    var bk = XQ.findGeneral(board, 'b');
    assert.ok(rk && XQ.isInPalace(rk.r, rk.c, 'r'), 'Red King must be in Red Palace');
    assert.ok(bk && XQ.isInPalace(bk.r, bk.c, 'b'), 'Black King must be in Black Palace');
    assert.strictEqual(XQ.isGeneralsFacing(board), false, 'Generals must not face initially');
    assert.strictEqual(XQ.isInCheck(board, 'b'), false, 'Black must not already be in check');

    for (var i = 0; i < pz.solution.length; i++) {
      var step = pz.solution[i];
      var m = step.move;
      var legal = XQ.isMoveLegal(board, m.from[0], m.from[1], m.to[0], m.to[1]);
      assert.ok(legal, 'Step ' + i + ' Red move must be legal');
      board = XQ.applyMove(board, legal);

      if (i === pz.solution.length - 1) {
        var finalSt = XQ.getGameStatus(board, 'b');
        assert.strictEqual(finalSt.status, 'checkmate', 'Final puzzle step must end in checkmate, got ' + finalSt.status);
      } else {
        assert.ok(step.reply, 'Intermediate step must have Black reply');
        var legalReply = XQ.isMoveLegal(board, step.reply.from[0], step.reply.from[1], step.reply.to[0], step.reply.to[1]);
        assert.ok(legalReply, 'Step ' + i + ' Black reply must be legal');
        board = XQ.applyMove(board, legalReply);
      }
    }
  });
});

console.log('\nTotal passed: ' + passed);
if (process.exitCode) {
  console.error('SOME TESTS FAILED!');
} else {
  console.log('ALL TESTS PASSED!');
}
