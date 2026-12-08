(function (root) {
  'use strict';

  var XQ = root.XQ = root.XQ || {};
  if (typeof require === 'function' && !XQ.getLegalMoves) {
    Object.assign(XQ, require('./engine.js'));
  }

  // Piece-Square Tables from Red's perspective (r=0 top Black back rank, r=9 bottom Red back rank)
  var PST = {
    P: [
      [  9,  9,  9, 11, 13, 11,  9,  9,  9],
      [ 19, 24, 34, 42, 44, 42, 34, 24, 19],
      [ 19, 24, 32, 37, 37, 37, 32, 24, 19],
      [ 19, 23, 27, 29, 30, 29, 27, 23, 19],
      [ 14, 18, 20, 27, 29, 27, 20, 18, 14],
      [  7,  0, 13,  0, 16,  0, 13,  0,  7],
      [  7,  0,  7,  0, 15,  0,  7,  0,  7],
      [  0,  0,  0,  0,  0,  0,  0,  0,  0],
      [  0,  0,  0,  0,  0,  0,  0,  0,  0],
      [  0,  0,  0,  0,  0,  0,  0,  0,  0]
    ],
    H: [
      [  4,  8, 16, 12,  4, 12, 16,  8,  4],
      [  4, 10, 28, 16,  8, 16, 28, 10,  4],
      [ 12, 14, 16, 20, 18, 20, 16, 14, 12],
      [  8, 24, 18, 24, 20, 24, 18, 24,  8],
      [  6, 16, 14, 18, 16, 18, 14, 16,  6],
      [  4, 12, 16, 14, 12, 14, 16, 12,  4],
      [  2,  6,  8,  6, 10,  6,  8,  6,  2],
      [  4,  2,  8,  8,  4,  8,  8,  2,  4],
      [  0,  2,  4,  4, -2,  4,  4,  2,  0],
      [  0, -4,  0,  0,  0,  0,  0, -4,  0]
    ],
    C: [
      [  6,  4,  0,-10,-12,-10,  0,  4,  6],
      [  2,  2,  0, -4,-14, -4,  0,  2,  2],
      [  2,  2,  0,-10, -8,-10,  0,  2,  2],
      [  0,  0, -2,  4, 10,  4, -2,  0,  0],
      [  0,  0,  0,  2,  8,  2,  0,  0,  0],
      [ -2,  0,  4,  2,  6,  2,  4,  0, -2],
      [  0,  0,  0,  2,  4,  2,  0,  0,  0],
      [  4,  0,  8,  6, 12,  6,  8,  0,  4],
      [  0,  2,  4,  6,  6,  6,  4,  2,  0],
      [  0,  0,  2,  6,  6,  6,  2,  0,  0]
    ],
    R: [
      [ 14, 14, 12, 18, 16, 18, 12, 14, 14],
      [ 16, 20, 18, 24, 26, 24, 18, 20, 16],
      [ 12, 12, 12, 18, 18, 18, 12, 12, 12],
      [ 12, 18, 16, 22, 22, 22, 16, 18, 12],
      [ 12, 14, 12, 18, 18, 18, 12, 14, 12],
      [ 12, 16, 14, 20, 20, 20, 14, 16, 12],
      [  6, 10,  8, 14, 14, 14,  8, 10,  6],
      [  4,  8,  6, 14, 12, 14,  6,  8,  4],
      [  8,  4,  8, 16,  8, 16,  8,  4,  8],
      [ -2, 10,  6, 14, 12, 14,  6, 10, -2]
    ],
    E: [
      [0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0],
      [ 0, 0, 2, 0, 0, 0, 2, 0, 0],
      [ 0, 0, 0, 0, 0, 0, 0, 0, 0],
      [ 4, 0, 0, 0, 8, 0, 0, 0, 4],
      [ 0, 0, 0, 0, 0, 0, 0, 0, 0],
      [ 0, 0, 2, 0, 0, 0, 2, 0, 0]
    ],
    A: [
      [0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0],
      [0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0],
      [ 0, 0, 0, 2, 0, 2, 0, 0, 0],
      [ 0, 0, 0, 0, 6, 0, 0, 0, 0],
      [ 0, 0, 0, 4, 0, 4, 0, 0, 0]
    ],
    K: [
      [0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0],
      [0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0],
      [ 0, 0, 0,-4,-6,-4, 0, 0, 0],
      [ 0, 0, 0, 0, 2, 0, 0, 0, 0],
      [ 0, 0, 0, 2, 8, 2, 0, 0, 0]
    ]
  };

  function getPieceValue(piece, r, c) {
    var base = XQ.PIECE_INFO[piece.type].value;
    if (piece.type === 'P' && XQ.hasCrossedRiver(r, piece.side)) {
      base = 180;
    }
    var pr = piece.side === 'r' ? r : (9 - r);
    var pc = piece.side === 'r' ? c : (8 - c);
    var pos = PST[piece.type][pr][pc] || 0;
    return base + pos;
  }

  // Returns positive if good for Red, negative if good for Black
  function evaluateBoard(board) {
    var score = 0;
    for (var r = 0; r < 10; r++) {
      for (var c = 0; c < 9; c++) {
        var p = board[r][c];
        if (!p) continue;
        var val = getPieceValue(p, r, c);
        score += (p.side === 'r' ? val : -val);
      }
    }
    return score;
  }

  function evaluateForSide(board, side) {
    var s = evaluateBoard(board);
    return side === 'r' ? s : -s;
  }

  function scoreMoveOrder(board, move) {
    var s = 0;
    var target = move.captured || board[move.to[0]][move.to[1]];
    if (target) {
      var attacker = board[move.from[0]][move.from[1]];
      var victimVal = XQ.PIECE_INFO[target.type].value;
      var attackerVal = attacker ? XQ.PIECE_INFO[attacker.type].value : 100;
      s += 10000 + victimVal * 10 - attackerVal;
    }
    // Prefer central columns
    var dc = Math.abs(4 - move.to[1]);
    s += (4 - dc) * 5;
    return s;
  }

  function orderMoves(board, moves, ttMoveKey) {
    moves.sort(function (a, b) {
      if (ttMoveKey) {
        var ka = a.from[0] + ',' + a.from[1] + '-' + a.to[0] + ',' + a.to[1];
        var kb = b.from[0] + ',' + b.from[1] + '-' + b.to[0] + ',' + b.to[1];
        if (ka === ttMoveKey) return -1;
        if (kb === ttMoveKey) return 1;
      }
      return scoreMoveOrder(board, b) - scoreMoveOrder(board, a);
    });
    return moves;
  }

  var MATE_SCORE = 50000;

  function quiescence(board, turn, alpha, beta, qDepth, deadline) {
    var standPat = evaluateForSide(board, turn);
    if (qDepth <= 0 || Date.now() > deadline) {
      return standPat;
    }
    if (standPat >= beta) return beta;
    if (standPat > alpha) alpha = standPat;

    var moves = XQ.getAllLegalMoves(board, turn);
    var captures = [];
    for (var i = 0; i < moves.length; i++) {
      if (moves[i].captured) captures.push(moves[i]);
    }
    orderMoves(board, captures, null);
    var enemy = turn === 'r' ? 'b' : 'r';

    for (var j = 0; j < captures.length; j++) {
      if (Date.now() > deadline) break;
      var next = XQ.applyMove(board, captures[j]);
      var score = -quiescence(next, enemy, -beta, -alpha, qDepth - 1, deadline);
      if (score >= beta) return beta;
      if (score > alpha) alpha = score;
    }
    return alpha;
  }

  function negamax(board, turn, depth, ply, alpha, beta, deadline, useQuiescence, state) {
    if (Date.now() > deadline) {
      state.aborted = true;
      return evaluateForSide(board, turn);
    }

    var moves = XQ.getAllLegalMoves(board, turn);
    if (moves.length === 0) {
      // Both checkmate and stalemate are losses in Xiangqi
      return -(MATE_SCORE - ply);
    }

    if (depth <= 0) {
      if (useQuiescence) {
        return quiescence(board, turn, alpha, beta, 3, deadline);
      }
      return evaluateForSide(board, turn);
    }

    orderMoves(board, moves, null);
    var enemy = turn === 'r' ? 'b' : 'r';
    var best = -Infinity;

    for (var i = 0; i < moves.length; i++) {
      var m = moves[i];
      var next = XQ.applyMove(board, m);
      var score = -negamax(next, enemy, depth - 1, ply + 1, -beta, -alpha, deadline, useQuiescence, state);
      if (state.aborted) return best > -Infinity ? best : evaluateForSide(board, turn);
      if (score > best) best = score;
      if (score > alpha) alpha = score;
      if (alpha >= beta) break;
    }
    return best;
  }

  function findBestMove(board, side, difficulty, recentHashes) {
    difficulty = difficulty || 'medium';
    var moves = XQ.getAllLegalMoves(board, side);
    if (moves.length === 0) return null;
    if (moves.length === 1) {
      return { move: moves[0], score: 0, depth: 1 };
    }

    var maxDepth = difficulty === 'easy' ? 1 : (difficulty === 'medium' ? 2 : 3);
    var timeBudget = difficulty === 'easy' ? 200 : (difficulty === 'medium' ? 450 : 850);
    var useQuiescence = difficulty !== 'easy';
    var deadline = Date.now() + timeBudget;
    var enemy = side === 'r' ? 'b' : 'r';

    var bestMove = moves[0];
    var bestScore = -Infinity;
    var bestKey = null;
    var reachedDepth = 0;

    for (var d = 1; d <= maxDepth; d++) {
      var state = { aborted: false };
      var ordered = orderMoves(board, moves.slice(), bestKey);
      var iterBestMove = ordered[0];
      var iterBestScore = -Infinity;
      var alpha = -Infinity;
      var beta = Infinity;

      for (var i = 0; i < ordered.length; i++) {
        var m = ordered[i];
        var next = XQ.applyMove(board, m);
        var score = -negamax(next, enemy, d - 1, 1, -beta, -alpha, deadline, useQuiescence, state);

        // Mild repetition avoidance unless winning strongly
        if (recentHashes && recentHashes.length > 0) {
          var h = XQ.boardHash(next, enemy);
          if (recentHashes.indexOf(h) !== -1 && score < MATE_SCORE - 100) {
            score -= 60;
          }
        }

        // For easy mode, add small noise so beginner players have fun tactical chances
        if (difficulty === 'easy') {
          score += (Math.random() - 0.5) * 45;
        }

        if (state.aborted && i > 0) break;

        if (score > iterBestScore) {
          iterBestScore = score;
          iterBestMove = m;
        }
        if (score > alpha) alpha = score;
      }

      if (!state.aborted) {
        bestMove = iterBestMove;
        bestScore = iterBestScore;
        bestKey = bestMove.from[0] + ',' + bestMove.from[1] + '-' + bestMove.to[0] + ',' + bestMove.to[1];
        reachedDepth = d;
        if (bestScore >= MATE_SCORE - 20) break;
      } else {
        break;
      }
    }

    return {
      move: bestMove,
      score: bestScore,
      depth: reachedDepth || 1
    };
  }

  function analyzeMoveForCoach(boardBefore, move, side) {
    var fr = move.from[0], fc = move.from[1];
    var tr = move.to[0], tc = move.to[1];
    var piece = boardBefore[fr][fc];
    if (!piece) return { grade: 'info', summary: '', details: [] };

    var info = XQ.PIECE_INFO[piece.type];
    var boardAfter = XQ.applyMove(boardBefore, move);
    var enemy = side === 'r' ? 'b' : 'r';
    var statusAfter = XQ.getGameStatus(boardAfter, enemy);
    var formatted = XQ.formatMoveVietnamese(boardBefore, move);

    var details = [];
    var grade = 'good';

    if (statusAfter.status === 'checkmate') {
      return {
        grade: 'brilliant',
        summary: 'Tuyệt chiêu Chiếu Bí (' + formatted.notation + ')!',
        details: ['Bạn đã khóa chặt mọi đường thoát của Tướng ' + XQ.sideName(enemy) + ' và giành chiến thắng!']
      };
    }

    if (statusAfter.status === 'stalemate') {
      return {
        grade: 'brilliant',
        summary: 'Ép Bí Cờ (' + formatted.notation + ') — Thắng cuộc!',
        details: ['Đối phương không còn nước đi hợp lệ nào. Trong Cờ Tướng, hết nước đi là thua!']
      };
    }

    if (statusAfter.status === 'check') {
      details.push('Nước đi tạo thế CHIẾU TƯỚNG, buộc đối phương phải lo phòng thủ.');
    }

    var cap = move.captured || boardBefore[tr][tc];
    if (cap) {
      var capInfo = XQ.PIECE_INFO[cap.type];
      details.push('Ăn được quân ' + capInfo.viet + ' (' + capInfo.points + ' điểm).');
    }

    // Check if the move saved an attacked piece
    var attackedBefore = XQ.getAttackedPieces(boardBefore, side);
    var attackedAfter = XQ.getAttackedPieces(boardAfter, side);
    if (attackedBefore.length > attackedAfter.length) {
      details.push('Giải nguy kịp thời cho quân đang bị đe dọa!');
    }

    // Positional observations
    if (piece.type === 'P' && !XQ.hasCrossedRiver(fr, side) && XQ.hasCrossedRiver(tr, side)) {
      details.push('Tốt đã vượt sông thành công! Từ nay Tốt có thể đi ngang cực kỳ lợi hại.');
    } else if (piece.type === 'C' && tc === 4 && fc !== 4) {
      details.push('Pháo Đầu (lộ 5) — nước khai trung cuộc kinh điển gây áp lực trực diện lên trung lộ.');
    } else if (piece.type === 'R' && (fr === 9 || fr === 0) && tr !== fr) {
      details.push('Xuất Xe khỏi hàng đáy giúp quân chủ lực (9 điểm) nhanh chóng tham chiến.');
    } else if (piece.type === 'H' && (fc === 1 || fc === 7) && (tc === 2 || tc === 6)) {
      details.push('Mã nhảy hướng trung tâm (Mã trong) giúp kiểm soát nhiều ô quan trọng và bảo vệ Tốt đầu.');
    }

    // Blunder check: did we leave a high-value piece hanging for free?
    var biggestThreat = null;
    for (var i = 0; i < attackedAfter.length; i++) {
      var att = attackedAfter[i];
      if (att.piece.type === 'R' || att.piece.type === 'C' || att.piece.type === 'H') {
        // Check if defended by seeing if taking it allows recapture
        var firstAttacker = att.attackers[0];
        var afterTake = XQ.applyMove(boardAfter, { from: [firstAttacker.r, firstAttacker.c], to: [att.r, att.c] });
        var defended = XQ.isSquareAttackedBy(afterTake, att.r, att.c, side);
        var attVal = XQ.PIECE_INFO[att.piece.type].value;
        var atkVal = XQ.PIECE_INFO[firstAttacker.piece.type].value;
        if (!defended || atkVal + 50 < attVal) {
          biggestThreat = { victim: att, attacker: firstAttacker, defended: defended };
          break;
        }
      }
    }

    if (biggestThreat) {
      grade = 'warning';
      var vName = XQ.PIECE_INFO[biggestThreat.victim.piece.type].viet;
      var aName = XQ.PIECE_INFO[biggestThreat.attacker.piece.type].viet;
      details.push('⚠️ Cảnh báo: Quân ' + vName + ' tại ' + XQ.formatCoord(biggestThreat.victim.r, biggestThreat.victim.c, side) +
        (biggestThreat.defended ? (' đang bị ' + aName + ' (giá trị thấp hơn) tấn công!') : (' không có quân bảo vệ và đang bị ' + aName + ' dọa ăn!')));
    }

    if (details.length === 0) {
      details.push('Nước đi ổn định, giữ vững đội hình ' + info.viet + '.');
    }

    var summary = grade === 'warning'
      ? ('Cẩn thận! ' + formatted.notation + ' có sơ hở')
      : (formatted.notation + ' — ' + formatted.text);

    return {
      grade: grade,
      summary: summary,
      details: details
    };
  }

  function getCoachHint(board, side) {
    var res = findBestMove(board, side, 'medium', []);
    if (!res || !res.move) return null;
    var formatted = XQ.formatMoveVietnamese(board, res.move);
    var analysis = analyzeMoveForCoach(board, res.move, side);
    return {
      move: res.move,
      notation: formatted.notation,
      text: formatted.text,
      score: res.score,
      explanation: analysis.details.join(' ')
    };
  }

  XQ.evaluateBoard = evaluateBoard;
  XQ.evaluateForSide = evaluateForSide;
  XQ.findBestMove = findBestMove;
  XQ.analyzeMoveForCoach = analyzeMoveForCoach;
  XQ.getCoachHint = getCoachHint;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = XQ;
  }
})(typeof window !== 'undefined' ? window : globalThis);
