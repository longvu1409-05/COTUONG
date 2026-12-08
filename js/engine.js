(function (root) {
  'use strict';

  var XQ = root.XQ = root.XQ || {};
  if (typeof require === 'function' && !XQ.PIECE_INFO) {
    Object.assign(XQ, require('./constants.js'));
  }

  function isInside(r, c) {
    return r >= 0 && r < 10 && c >= 0 && c < 9;
  }

  function cloneBoard(board) {
    var copy = new Array(10);
    for (var r = 0; r < 10; r++) {
      var row = board[r];
      var newRow = new Array(9);
      for (var c = 0; c < 9; c++) {
        var p = row[c];
        newRow[c] = p ? { side: p.side, type: p.type } : null;
      }
      copy[r] = newRow;
    }
    return copy;
  }

  function isInPalace(r, c, side) {
    if (c < 3 || c > 5) return false;
    return side === 'r' ? (r >= 7 && r <= 9) : (r >= 0 && r <= 2);
  }

  function isOwnSide(r, side) {
    return side === 'r' ? r >= 5 : r <= 4;
  }

  function hasCrossedRiver(r, side) {
    return side === 'r' ? r <= 4 : r >= 5;
  }

  function findGeneral(board, side) {
    for (var r = (side === 'r' ? 7 : 0); r <= (side === 'r' ? 9 : 2); r++) {
      for (var c = 3; c <= 5; c++) {
        var p = board[r][c];
        if (p && p.side === side && p.type === 'K') {
          return { r: r, c: c };
        }
      }
    }
    for (var rr = 0; rr < 10; rr++) {
      for (var cc = 0; cc < 9; cc++) {
        var pp = board[rr][cc];
        if (pp && pp.side === side && pp.type === 'K') {
          return { r: rr, c: cc };
        }
      }
    }
    return null;
  }

  function isGeneralsFacing(board) {
    var rk = findGeneral(board, 'r');
    var bk = findGeneral(board, 'b');
    if (!rk || !bk || rk.c !== bk.c) return false;
    var minR = Math.min(rk.r, bk.r);
    var maxR = Math.max(rk.r, bk.r);
    for (var r = minR + 1; r < maxR; r++) {
      if (board[r][rk.c]) return false;
    }
    return true;
  }

  function getPseudoLegalMoves(board, r, c) {
    var p = board[r][c];
    if (!p) return [];
    var moves = [];
    var side = p.side;
    var type = p.type;
    var dr, dc, nr, nc, mr, mc, i, target;

    if (type === 'K') {
      var kDirs = [[-1, 0], [1, 0], [0, -1], [0, 1]];
      for (i = 0; i < kDirs.length; i++) {
        nr = r + kDirs[i][0];
        nc = c + kDirs[i][1];
        if (isInside(nr, nc) && isInPalace(nr, nc, side)) {
          target = board[nr][nc];
          if (!target || target.side !== side) {
            moves.push({ from: [r, c], to: [nr, nc], captured: target ? { side: target.side, type: target.type } : null });
          }
        }
      }
    } else if (type === 'A') {
      var aDirs = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
      for (i = 0; i < aDirs.length; i++) {
        nr = r + aDirs[i][0];
        nc = c + aDirs[i][1];
        if (isInside(nr, nc) && isInPalace(nr, nc, side)) {
          target = board[nr][nc];
          if (!target || target.side !== side) {
            moves.push({ from: [r, c], to: [nr, nc], captured: target ? { side: target.side, type: target.type } : null });
          }
        }
      }
    } else if (type === 'E') {
      var eDirs = [[-2, -2], [-2, 2], [2, -2], [2, 2]];
      for (i = 0; i < eDirs.length; i++) {
        nr = r + eDirs[i][0];
        nc = c + eDirs[i][1];
        mr = r + eDirs[i][0] / 2;
        mc = c + eDirs[i][1] / 2;
        if (isInside(nr, nc) && isOwnSide(nr, side) && !board[mr][mc]) {
          target = board[nr][nc];
          if (!target || target.side !== side) {
            moves.push({ from: [r, c], to: [nr, nc], captured: target ? { side: target.side, type: target.type } : null });
          }
        }
      }
    } else if (type === 'H') {
      var hSteps = [
        { dr: -2, dc: -1, lr: -1, lc: 0 },
        { dr: -2, dc: 1, lr: -1, lc: 0 },
        { dr: 2, dc: -1, lr: 1, lc: 0 },
        { dr: 2, dc: 1, lr: 1, lc: 0 },
        { dr: -1, dc: -2, lr: 0, lc: -1 },
        { dr: 1, dc: -2, lr: 0, lc: -1 },
        { dr: -1, dc: 2, lr: 0, lc: 1 },
        { dr: 1, dc: 2, lr: 0, lc: 1 }
      ];
      for (i = 0; i < hSteps.length; i++) {
        var st = hSteps[i];
        nr = r + st.dr;
        nc = c + st.dc;
        mr = r + st.lr;
        mc = c + st.lc;
        if (isInside(nr, nc) && !board[mr][mc]) {
          target = board[nr][nc];
          if (!target || target.side !== side) {
            moves.push({ from: [r, c], to: [nr, nc], captured: target ? { side: target.side, type: target.type } : null });
          }
        }
      }
    } else if (type === 'R') {
      var rDirs = [[-1, 0], [1, 0], [0, -1], [0, 1]];
      for (i = 0; i < rDirs.length; i++) {
        dr = rDirs[i][0];
        dc = rDirs[i][1];
        nr = r + dr;
        nc = c + dc;
        while (isInside(nr, nc)) {
          target = board[nr][nc];
          if (!target) {
            moves.push({ from: [r, c], to: [nr, nc], captured: null });
          } else {
            if (target.side !== side) {
              moves.push({ from: [r, c], to: [nr, nc], captured: { side: target.side, type: target.type } });
            }
            break;
          }
          nr += dr;
          nc += dc;
        }
      }
    } else if (type === 'C') {
      var cDirs = [[-1, 0], [1, 0], [0, -1], [0, 1]];
      for (i = 0; i < cDirs.length; i++) {
        dr = cDirs[i][0];
        dc = cDirs[i][1];
        nr = r + dr;
        nc = c + dc;
        var jumped = false;
        while (isInside(nr, nc)) {
          target = board[nr][nc];
          if (!jumped) {
            if (!target) {
              moves.push({ from: [r, c], to: [nr, nc], captured: null });
            } else {
              jumped = true;
            }
          } else {
            if (target) {
              if (target.side !== side) {
                moves.push({ from: [r, c], to: [nr, nc], captured: { side: target.side, type: target.type } });
              }
              break;
            }
          }
          nr += dr;
          nc += dc;
        }
      }
    } else if (type === 'P') {
      var fwd = side === 'r' ? -1 : 1;
      nr = r + fwd;
      if (isInside(nr, c)) {
        target = board[nr][c];
        if (!target || target.side !== side) {
          moves.push({ from: [r, c], to: [nr, c], captured: target ? { side: target.side, type: target.type } : null });
        }
      }
      if (hasCrossedRiver(r, side)) {
        var sideDirs = [-1, 1];
        for (i = 0; i < sideDirs.length; i++) {
          nc = c + sideDirs[i];
          if (isInside(r, nc)) {
            target = board[r][nc];
            if (!target || target.side !== side) {
              moves.push({ from: [r, c], to: [r, nc], captured: target ? { side: target.side, type: target.type } : null });
            }
          }
        }
      }
    }
    return moves;
  }

  function applyMove(board, move) {
    var next = cloneBoard(board);
    var fr = move.from[0], fc = move.from[1];
    var tr = move.to[0], tc = move.to[1];
    next[tr][tc] = next[fr][fc];
    next[fr][fc] = null;
    return next;
  }

  function isSquareAttackedBy(board, targetR, targetC, attackerSide) {
    for (var r = 0; r < 10; r++) {
      for (var c = 0; c < 9; c++) {
        var p = board[r][c];
        if (!p || p.side !== attackerSide) continue;
        var moves = getPseudoLegalMoves(board, r, c);
        for (var i = 0; i < moves.length; i++) {
          if (moves[i].to[0] === targetR && moves[i].to[1] === targetC) {
            return true;
          }
        }
      }
    }
    return false;
  }

  function isInCheck(board, side) {
    var king = findGeneral(board, side);
    if (!king) return false;
    var enemy = side === 'r' ? 'b' : 'r';
    return isSquareAttackedBy(board, king.r, king.c, enemy);
  }

  function getLegalMoves(board, r, c) {
    var p = board[r][c];
    if (!p) return [];
    var pseudo = getPseudoLegalMoves(board, r, c);
    var legal = [];
    for (var i = 0; i < pseudo.length; i++) {
      var m = pseudo[i];
      var next = applyMove(board, m);
      if (!isGeneralsFacing(next) && !isInCheck(next, p.side)) {
        legal.push(m);
      }
    }
    return legal;
  }

  function getAllLegalMoves(board, side) {
    var all = [];
    for (var r = 0; r < 10; r++) {
      for (var c = 0; c < 9; c++) {
        var p = board[r][c];
        if (p && p.side === side) {
          var moves = getLegalMoves(board, r, c);
          for (var i = 0; i < moves.length; i++) {
            all.push(moves[i]);
          }
        }
      }
    }
    return all;
  }

  function isMoveLegal(board, fromR, fromC, toR, toC) {
    var moves = getLegalMoves(board, fromR, fromC);
    for (var i = 0; i < moves.length; i++) {
      if (moves[i].to[0] === toR && moves[i].to[1] === toC) {
        return moves[i];
      }
    }
    return null;
  }

  function getGameStatus(board, turn) {
    var inCheck = isInCheck(board, turn);
    var legalMoves = getAllLegalMoves(board, turn);
    var enemy = turn === 'r' ? 'b' : 'r';
    if (legalMoves.length === 0) {
      return {
        status: inCheck ? 'checkmate' : 'stalemate',
        winner: enemy,
        inCheck: inCheck,
        legalMoveCount: 0
      };
    }
    return {
      status: inCheck ? 'check' : 'playing',
      winner: null,
      inCheck: inCheck,
      legalMoveCount: legalMoves.length
    };
  }

  function boardHash(board, turn) {
    var s = turn + ':';
    for (var r = 0; r < 10; r++) {
      for (var c = 0; c < 9; c++) {
        var p = board[r][c];
        if (!p) {
          s += '.';
        } else {
          s += (p.side === 'r' ? p.type : p.type.toLowerCase());
        }
      }
      if (r < 9) s += '/';
    }
    return s;
  }

  function formatMoveVietnamese(boardBefore, move) {
    var fr = move.from[0], fc = move.from[1];
    var tr = move.to[0], tc = move.to[1];
    var piece = boardBefore[fr][fc];
    if (!piece) {
      return { notation: '??', text: 'Nước đi không xác định', pieceName: '' };
    }
    var info = XQ.PIECE_INFO[piece.type];
    var side = piece.side;
    var startFile = XQ.getFileNumber(fc, side);
    var endFile = XQ.getFileNumber(tc, side);

    // Check for duplicate piece of same side & type on the same file
    var sameFileRows = [];
    for (var r = 0; r < 10; r++) {
      var other = boardBefore[r][fc];
      if (other && other.side === side && other.type === piece.type) {
        sameFileRows.push(r);
      }
    }
    var prefixCode = info.code;
    var prefixText = info.viet;
    var posQualifier = '';
    if (sameFileRows.length >= 2) {
      // Forward is smaller r for Red, larger r for Black
      sameFileRows.sort(function (a, b) {
        return side === 'r' ? a - b : b - a;
      });
      var idx = sameFileRows.indexOf(fr);
      if (sameFileRows.length === 2) {
        posQualifier = idx === 0 ? 'Tiền' : 'Hậu';
      } else {
        posQualifier = idx === 0 ? 'Tiền' : (idx === sameFileRows.length - 1 ? 'Hậu' : 'Trung');
      }
    }

    var dirSymbol, dirWord;
    if (fr === tr) {
      dirSymbol = '-';
      dirWord = 'bình';
    } else {
      var isForward = side === 'r' ? (tr < fr) : (tr > fr);
      dirSymbol = isForward ? '.' : '/';
      dirWord = isForward ? 'tấn' : 'thoái';
    }

    var destNum;
    if (fr === tr) {
      destNum = endFile;
    } else if (piece.type === 'K' || piece.type === 'R' || piece.type === 'C' || piece.type === 'P') {
      destNum = Math.abs(tr - fr);
    } else {
      destNum = endFile;
    }

    var notation = posQualifier
      ? (posQualifier[0] + prefixCode + dirSymbol + destNum)
      : (prefixCode + startFile + dirSymbol + destNum);

    var text = posQualifier
      ? (posQualifier + ' ' + prefixText + ' ' + dirWord + ' ' + destNum)
      : (prefixText + ' ' + startFile + ' ' + dirWord + ' ' + destNum);

    if (move.captured || boardBefore[tr][tc]) {
      var cap = move.captured || boardBefore[tr][tc];
      text += ' (ăn ' + XQ.PIECE_INFO[cap.type].viet + ')';
    }

    return {
      notation: notation,
      text: text,
      pieceName: info.viet
    };
  }

  function getAttackedPieces(board, side) {
    var enemy = side === 'r' ? 'b' : 'r';
    var attackedMap = {};
    for (var r = 0; r < 10; r++) {
      for (var c = 0; c < 9; c++) {
        var ep = board[r][c];
        if (!ep || ep.side !== enemy) continue;
        var moves = getLegalMoves(board, r, c);
        for (var i = 0; i < moves.length; i++) {
          var tr = moves[i].to[0], tc = moves[i].to[1];
          var victim = board[tr][tc];
          if (victim && victim.side === side) {
            var key = tr + ',' + tc;
            if (!attackedMap[key]) {
              attackedMap[key] = {
                r: tr,
                c: tc,
                piece: victim,
                attackers: []
              };
            }
            attackedMap[key].attackers.push({ r: r, c: c, piece: ep });
          }
        }
      }
    }
    var list = [];
    for (var k in attackedMap) {
      if (Object.prototype.hasOwnProperty.call(attackedMap, k)) {
        list.push(attackedMap[k]);
      }
    }
    list.sort(function (a, b) {
      return XQ.PIECE_INFO[b.piece.type].value - XQ.PIECE_INFO[a.piece.type].value;
    });
    return list;
  }

  function explainMoveRule(board, fromR, fromC, toR, toC) {
    var p = board[fromR][fromC];
    if (!p) {
      return {
        legal: false,
        reasonCode: 'EMPTY',
        title: 'Ô xuất phát trống',
        explanation: 'Không có quân cờ nào tại ô bạn chọn.',
        markers: [],
        zones: []
      };
    }
    var side = p.side;
    var info = XQ.PIECE_INFO[p.type];
    var target = board[toR][toC];

    if (fromR === toR && fromC === toC) {
      return {
        legal: false,
        reasonCode: 'SAME_SQUARE',
        title: 'Cùng một ô',
        explanation: 'Bạn đang bấm lại vào chính ô chứa quân ' + info.viet + '.',
        markers: [],
        zones: []
      };
    }

    if (target && target.side === side) {
      return {
        legal: false,
        reasonCode: 'FRIENDLY_FIRE',
        title: 'Không thể ăn quân mình',
        explanation: 'Ô đích đang có quân ' + XQ.PIECE_INFO[target.type].viet + ' cùng phe ' + XQ.sideName(side) + '. Bạn không thể tự ăn quân đồng minh.',
        markers: [{ r: toR, c: toC, type: 'block', text: 'Quân mình' }],
        zones: []
      };
    }

    var dr = toR - fromR;
    var dc = toC - fromC;
    var adr = Math.abs(dr);
    var adc = Math.abs(dc);
    var markers = [];
    var zones = [];

    // Check piece-specific geometry and blocking rules
    if (p.type === 'K') {
      if (!isInPalace(toR, toC, side)) {
        return {
          legal: false,
          reasonCode: 'OUT_OF_PALACE',
          title: 'Ngoài phạm vi Cửu Cung',
          explanation: 'Quân Tướng chỉ được phép di chuyển bên trong Cửu Cung (ô vuông 3×3 của phe ' + XQ.sideName(side) + '), không thể bước ra ngoài.',
          markers: [{ r: toR, c: toC, type: 'block', text: 'Ngoài Cung' }],
          zones: [{ type: side === 'r' ? 'palace-red' : 'palace-black' }]
        };
      }
      if (adr + adc !== 1) {
        return {
          legal: false,
          reasonCode: 'KING_GEOMETRY',
          title: 'Tướng chỉ đi 1 ô ngang hoặc dọc',
          explanation: 'Quân Tướng chỉ được đi từng bước 1 ô theo chiều ngang hoặc chiều dọc, không được đi chéo hay nhảy nhiều ô.',
          markers: [{ r: toR, c: toC, type: 'block', text: 'Sai hướng' }],
          zones: [{ type: side === 'r' ? 'palace-red' : 'palace-black' }]
        };
      }
    } else if (p.type === 'A') {
      if (!isInPalace(toR, toC, side)) {
        return {
          legal: false,
          reasonCode: 'OUT_OF_PALACE',
          title: 'Sĩ không được rời Cửu Cung',
          explanation: 'Quân Sĩ là cận vệ, chỉ đi chéo 1 ô bên trong Cửu Cung (5 điểm đứng hợp lệ).',
          markers: [{ r: toR, c: toC, type: 'block', text: 'Ngoài Cung' }],
          zones: [{ type: side === 'r' ? 'palace-red' : 'palace-black' }]
        };
      }
      if (!(adr === 1 && adc === 1)) {
        return {
          legal: false,
          reasonCode: 'ADVISOR_GEOMETRY',
          title: 'Sĩ chỉ đi chéo 1 ô',
          explanation: 'Quân Sĩ chỉ được đi chéo đúng 1 ô mỗi nước trong Cửu Cung, không đi thẳng hay ngang.',
          markers: [{ r: toR, c: toC, type: 'block', text: 'Phải đi chéo 1 ô' }],
          zones: [{ type: side === 'r' ? 'palace-red' : 'palace-black' }]
        };
      }
    } else if (p.type === 'E') {
      if (!isOwnSide(toR, side)) {
        return {
          legal: false,
          reasonCode: 'ELEPHANT_RIVER',
          title: 'Tượng không được qua sông',
          explanation: 'Quân Tượng là quân phòng ngự sân nhà, tuyệt đối không được phép vượt qua sông sang phần sân đối phương.',
          markers: [{ r: toR, c: toC, type: 'block', text: 'Cấm qua sông' }],
          zones: [{ type: 'river' }]
        };
      }
      if (!(adr === 2 && adc === 2)) {
        return {
          legal: false,
          reasonCode: 'ELEPHANT_GEOMETRY',
          title: 'Tượng đi chéo 2 ô (hình chữ Điền)',
          explanation: 'Quân Tượng phải đi chéo đúng 2 ô theo đường chéo hình vuông 2×2.',
          markers: [{ r: toR, c: toC, type: 'block', text: 'Chéo 2 ô' }],
          zones: []
        };
      }
      var eyeR = fromR + dr / 2;
      var eyeC = fromC + dc / 2;
      if (board[eyeR][eyeC]) {
        var blocker = board[eyeR][eyeC];
        return {
          legal: false,
          reasonCode: 'ELEPHANT_BLOCKED',
          title: 'Bị cản mắt Tượng!',
          explanation: 'Ô chính giữa đường chéo (' + XQ.formatCoord(eyeR, eyeC, side) + ') đang có quân ' + XQ.PIECE_INFO[blocker.type].viet + ' đứng chắn. Theo luật, bị "cản mắt Tượng" nên không bay qua được.',
          markers: [
            { r: eyeR, c: eyeC, type: 'block', text: 'Cản mắt' },
            { r: toR, c: toC, type: 'danger', text: 'Không tới được' }
          ],
          zones: []
        };
      }
    } else if (p.type === 'H') {
      if (!((adr === 2 && adc === 1) || (adr === 1 && adc === 2))) {
        return {
          legal: false,
          reasonCode: 'HORSE_GEOMETRY',
          title: 'Mã đi hình chữ L (chữ Nhật)',
          explanation: 'Quân Mã đi 1 ô thẳng rồi 1 ô chéo (tạo hình chữ L 2×1). Ô bạn chọn không nằm trên đường đi chữ L.',
          markers: [{ r: toR, c: toC, type: 'block', text: 'Không phải chữ L' }],
          zones: []
        };
      }
      var legR = fromR + (adr === 2 ? (dr > 0 ? 1 : -1) : 0);
      var legC = fromC + (adc === 2 ? (dc > 0 ? 1 : -1) : 0);
      if (board[legR][legC]) {
        var legPiece = board[legR][legC];
        return {
          legal: false,
          reasonCode: 'HORSE_BLOCKED',
          title: 'Bị cản chân Mã!',
          explanation: 'Ngay sát chân Mã theo hướng đi (' + XQ.formatCoord(legR, legC, side) + ') có quân ' + XQ.PIECE_INFO[legPiece.type].viet + ' đứng cản. Mã không thể nhảy qua quân cản chân.',
          markers: [
            { r: legR, c: legC, type: 'block', text: 'Cản chân' },
            { r: toR, c: toC, type: 'danger', text: 'Bị chặn' }
          ],
          zones: []
        };
      }
    } else if (p.type === 'R') {
      if (dr !== 0 && dc !== 0) {
        return {
          legal: false,
          reasonCode: 'ROOK_GEOMETRY',
          title: 'Xe chỉ đi ngang hoặc dọc',
          explanation: 'Quân Xe di chuyển thẳng theo hàng ngang hoặc cột dọc bao nhiêu ô tùy ý, không đi chéo.',
          markers: [{ r: toR, c: toC, type: 'block', text: 'Không đi chéo' }],
          zones: []
        };
      }
      var stepR = dr === 0 ? 0 : (dr > 0 ? 1 : -1);
      var stepC = dc === 0 ? 0 : (dc > 0 ? 1 : -1);
      var cr = fromR + stepR, cc = fromC + stepC;
      while (cr !== toR || cc !== toC) {
        if (board[cr][cc]) {
          return {
            legal: false,
            reasonCode: 'ROOK_BLOCKED',
            title: 'Xe không thể nhảy qua quân khác',
            explanation: 'Trên đường đi của Xe có quân ' + XQ.PIECE_INFO[board[cr][cc].type].viet + ' đứng chắn ở ' + XQ.formatCoord(cr, cc, side) + '. Xe phải dừng lại hoặc ăn quân cản (nếu là quân địch).',
            markers: [{ r: cr, c: cc, type: 'block', text: 'Cản đường' }],
            zones: []
          };
        }
        cr += stepR;
        cc += stepC;
      }
    } else if (p.type === 'C') {
      if (dr !== 0 && dc !== 0) {
        return {
          legal: false,
          reasonCode: 'CANNON_GEOMETRY',
          title: 'Pháo chỉ đi ngang hoặc dọc',
          explanation: 'Quân Pháo di chuyển thẳng theo hàng ngang hoặc cột dọc, không được đi chéo.',
          markers: [{ r: toR, c: toC, type: 'block', text: 'Không đi chéo' }],
          zones: []
        };
      }
      var cStepR = dr === 0 ? 0 : (dr > 0 ? 1 : -1);
      var cStepC = dc === 0 ? 0 : (dc > 0 ? 1 : -1);
      var between = [];
      var rr = fromR + cStepR, ccc = fromC + cStepC;
      while (rr !== toR || ccc !== toC) {
        if (board[rr][ccc]) {
          between.push({ r: rr, c: ccc, piece: board[rr][ccc] });
        }
        rr += cStepR;
        ccc += cStepC;
      }
      if (!target) {
        if (between.length > 0) {
          return {
            legal: false,
            reasonCode: 'CANNON_NO_JUMP_MOVE',
            title: 'Pháo đi thường không được nhảy',
            explanation: 'Khi di chuyển vào ô trống (không ăn quân), Pháo đi giống Xe và không được nhảy qua quân khác. Chỉ khi ăn quân Pháo mới cần nhảy qua đúng 1 ngòi.',
            markers: [{ r: between[0].r, c: between[0].c, type: 'block', text: 'Chặn đường' }],
            zones: []
          };
        }
      } else {
        if (between.length === 0) {
          return {
            legal: false,
            reasonCode: 'CANNON_NEED_SCREEN',
            title: 'Pháo ăn quân cần có 1 ngòi!',
            explanation: 'Giữa Pháo và quân ' + XQ.PIECE_INFO[target.type].viet + ' hiện không có quân nào làm ngòi. Pháo bắt buộc phải nhảy qua ĐÚNG 1 quân (gọi là ngòi) mới ăn được quân địch.',
            markers: [{ r: toR, c: toC, type: 'block', text: 'Thiếu ngòi' }],
            zones: []
          };
        }
        if (between.length > 1) {
          return {
            legal: false,
            reasonCode: 'CANNON_TOO_MANY_SCREENS',
            title: 'Có quá nhiều quân ở giữa (' + between.length + ' quân)',
            explanation: 'Pháo chỉ được nhảy qua ĐÚNG 1 ngòi để ăn quân. Hiện có ' + between.length + ' quân nằm giữa Pháo và mục tiêu nên không bắn tới được.',
            markers: between.map(function (b, idx) {
              return { r: b.r, c: b.c, type: 'block', text: 'Ngòi ' + (idx + 1) };
            }),
            zones: []
          };
        }
        markers.push({ r: between[0].r, c: between[0].c, type: 'screen', text: 'Ngòi Pháo' });
      }
    } else if (p.type === 'P') {
      var fwd = side === 'r' ? -1 : 1;
      var crossed = hasCrossedRiver(fromR, side);
      if (dr === -fwd && dc === 0) {
        return {
          legal: false,
          reasonCode: 'PAWN_NO_BACKWARD',
          title: 'Tốt không bao giờ đi lùi',
          explanation: 'Quân Tốt (Binh) chỉ tiến lên phía trước (hoặc đi ngang sau khi qua sông), tuyệt đối không được đi giật lùi.',
          markers: [{ r: toR, c: toC, type: 'block', text: 'Cấm đi lùi' }],
          zones: []
        };
      }
      if (!crossed && dr !== fwd) {
        return {
          legal: false,
          reasonCode: 'PAWN_BEFORE_RIVER',
          title: 'Tốt chưa qua sông chỉ đi thẳng 1 ô',
          explanation: 'Quân Tốt này vẫn đang ở sân nhà, chưa vượt sông nên chưa thể đi ngang. Hãy tiến thẳng qua sông (sang hàng bên kia) để mở khóa khả năng đi ngang!',
          markers: [{ r: toR, c: toC, type: 'block', text: 'Chưa qua sông' }],
          zones: [{ type: 'river' }]
        };
      }
      if (adr + adc !== 1 || (dr !== fwd && dr !== 0)) {
        return {
          legal: false,
          reasonCode: 'PAWN_GEOMETRY',
          title: 'Tốt chỉ đi 1 ô mỗi nước',
          explanation: 'Quân Tốt chỉ bước đúng 1 ô: tiến thẳng trước khi qua sông, tiến thẳng hoặc rẽ trái/phải 1 ô sau khi qua sông.',
          markers: [{ r: toR, c: toC, type: 'block', text: 'Sai bước' }],
          zones: []
        };
      }
    }

    // Geometry and piece-rules passed! Now check Global General Rules: Flying General & Self-Check.
    var nextBoard = applyMove(board, { from: [fromR, fromC], to: [toR, toC] });
    if (isGeneralsFacing(nextBoard)) {
      var rk = findGeneral(nextBoard, 'r');
      var bk = findGeneral(nextBoard, 'b');
      return {
        legal: false,
        reasonCode: 'FLYING_GENERAL',
        title: 'Vi phạm luật Lộ Mặt Tướng!',
        explanation: 'Nước đi này làm hai Tướng Đỏ và Đen đối diện trực tiếp trên cùng một cột dọc mà không có quân nào chắn giữa. Theo luật Cờ Tướng, Tướng không được nhìn mặt nhau!',
        markers: [
          { r: rk.r, c: rk.c, type: 'danger', text: 'Lộ mặt' },
          { r: bk.r, c: bk.c, type: 'danger', text: 'Lộ mặt' }
        ],
        zones: [{ type: 'line', from: [bk.r, bk.c], to: [rk.r, rk.c] }]
      };
    }

    if (isInCheck(nextBoard, side)) {
      return {
        legal: false,
        reasonCode: 'SELF_CHECK',
        title: 'Nước đi làm Tướng bị chiếu!',
        explanation: 'Sau nước đi này, Tướng ' + XQ.sideName(side) + ' sẽ rơi vào (hoặc vẫn đang ở) thế bị quân địch chiếu. Bạn phải hóa giải thế chiếu hoặc bảo vệ Tướng!',
        markers: [{ r: toR, c: toC, type: 'danger', text: 'Tướng nguy hiểm' }],
        zones: []
      };
    }

    // Legal move!
    var formatted = formatMoveVietnamese(board, {
      from: [fromR, fromC],
      to: [toR, toC],
      captured: target
    });
    var extra = '';
    var enemy = side === 'r' ? 'b' : 'r';
    var nextStatus = getGameStatus(nextBoard, enemy);
    if (nextStatus.status === 'checkmate') {
      extra = ' — Chiếu bí! Thắng ngay lập tức!';
    } else if (nextStatus.status === 'check') {
      extra = ' — Chiếu tướng đối phương!';
    } else if (target) {
      extra = ' — Ăn gọn quân ' + XQ.PIECE_INFO[target.type].viet + '.';
    }

    markers.push({ r: toR, c: toC, type: 'target', text: 'Hợp lệ' });
    return {
      legal: true,
      reasonCode: 'LEGAL',
      title: 'Nước đi hợp lệ: ' + formatted.notation,
      explanation: formatted.text + extra,
      markers: markers,
      zones: zones
    };
  }

  XQ.isInside = isInside;
  XQ.cloneBoard = cloneBoard;
  XQ.isInPalace = isInPalace;
  XQ.isOwnSide = isOwnSide;
  XQ.hasCrossedRiver = hasCrossedRiver;
  XQ.findGeneral = findGeneral;
  XQ.isGeneralsFacing = isGeneralsFacing;
  XQ.getPseudoLegalMoves = getPseudoLegalMoves;
  XQ.applyMove = applyMove;
  XQ.isSquareAttackedBy = isSquareAttackedBy;
  XQ.isInCheck = isInCheck;
  XQ.getLegalMoves = getLegalMoves;
  XQ.getAllLegalMoves = getAllLegalMoves;
  XQ.isMoveLegal = isMoveLegal;
  XQ.getGameStatus = getGameStatus;
  XQ.boardHash = boardHash;
  XQ.formatMoveVietnamese = formatMoveVietnamese;
  XQ.getAttackedPieces = getAttackedPieces;
  XQ.explainMoveRule = explainMoveRule;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = XQ;
  }
})(typeof window !== 'undefined' ? window : globalThis);
