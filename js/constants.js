(function (root) {
  'use strict';

  var XQ = root.XQ = root.XQ || {};

  var PIECE_INFO = {
    K: {
      type: 'K',
      hanzi: { r: '帥', b: '將' },
      viet: 'Tướng',
      vietShort: 'Tg',
      code: 'Tg',
      points: 0,
      value: 10000,
      role: 'Chủ soái tối cao — mất Tướng là thua ngay'
    },
    A: {
      type: 'A',
      hanzi: { r: '仕', b: '士' },
      viet: 'Sĩ',
      vietShort: 'Sĩ',
      code: 'S',
      points: 2,
      value: 200,
      role: 'Cận vệ chéo trong Cửu Cung, bảo vệ Tướng'
    },
    E: {
      type: 'E',
      hanzi: { r: '相', b: '象' },
      viet: 'Tượng',
      vietShort: 'Tg.',
      code: 'T',
      points: 2,
      value: 200,
      role: 'Phòng ngự sân nhà, chặn đường tấn công chéo'
    },
    H: {
      type: 'H',
      hanzi: { r: '傌', b: '馬' },
      viet: 'Mã',
      vietShort: 'Mã',
      code: 'M',
      points: 4,
      value: 400,
      role: 'Kỵ binh cơ động, đi chữ L (nhật), dễ bị cản chân'
    },
    R: {
      type: 'R',
      hanzi: { r: '俥', b: '車' },
      viet: 'Xe',
      vietShort: 'Xe',
      code: 'X',
      points: 9,
      value: 900,
      role: 'Chủ lực mạnh nhất bàn cờ, tung hoành ngang dọc'
    },
    C: {
      type: 'C',
      hanzi: { r: '炮', b: '砲' },
      viet: 'Pháo',
      vietShort: 'Pháo',
      code: 'P',
      points: 4.5,
      value: 450,
      role: 'Pháo tầm xa, cần đúng 1 ngòi để ăn quân'
    },
    P: {
      type: 'P',
      hanzi: { r: '兵', b: '卒' },
      viet: 'Tốt',
      vietShort: 'Tốt',
      code: 'B',
      points: 1,
      value: 100,
      role: 'Bộ binh tiến thẳng; qua sông được đi ngang cực mạnh'
    }
  };

  var CHAR_TO_PIECE = {
    K: { side: 'r', type: 'K' },
    A: { side: 'r', type: 'A' },
    E: { side: 'r', type: 'E' },
    H: { side: 'r', type: 'H' },
    R: { side: 'r', type: 'R' },
    C: { side: 'r', type: 'C' },
    P: { side: 'r', type: 'P' },
    k: { side: 'b', type: 'K' },
    a: { side: 'b', type: 'A' },
    e: { side: 'b', type: 'E' },
    h: { side: 'b', type: 'H' },
    r: { side: 'b', type: 'R' },
    c: { side: 'b', type: 'C' },
    p: { side: 'b', type: 'P' }
  };

  var INITIAL_BOARD_ROWS = [
    'rheakaehr',
    '.........',
    '.c.....c.',
    'p.p.p.p.p',
    '.........',
    '.........',
    'P.P.P.P.P',
    '.C.....C.',
    '.........',
    'RHEAKAEHR'
  ];

  function createEmptyBoard() {
    var b = [];
    for (var r = 0; r < 10; r++) {
      var row = [];
      for (var c = 0; c < 9; c++) {
        row.push(null);
      }
      b.push(row);
    }
    return b;
  }

  function parseBoard(rows) {
    if (!Array.isArray(rows) || rows.length !== 10) {
      throw new Error('Board must have exactly 10 rows');
    }
    var board = [];
    for (var r = 0; r < 10; r++) {
      var str = rows[r];
      if (typeof str !== 'string' || str.length !== 9) {
        throw new Error('Row ' + r + ' must have length 9');
      }
      var row = [];
      for (var c = 0; c < 9; c++) {
        var ch = str[c];
        if (ch === '.') {
          row.push(null);
        } else {
          var spec = CHAR_TO_PIECE[ch];
          if (!spec) {
            throw new Error('Unknown piece char "' + ch + '" at (' + r + ',' + c + ')');
          }
          row.push({ side: spec.side, type: spec.type });
        }
      }
      board.push(row);
    }
    return board;
  }

  function createInitialBoard() {
    return parseBoard(INITIAL_BOARD_ROWS);
  }

  function sideName(side) {
    return side === 'r' ? 'Đỏ' : 'Đen';
  }

  function oppositeSide(side) {
    return side === 'r' ? 'b' : 'r';
  }

  function getPieceLabel(piece, mode) {
    if (!piece) return '';
    var info = PIECE_INFO[piece.type];
    if (!info) return '';
    if (mode === 'viet') return info.vietShort;
    return info.hanzi[piece.side];
  }

  function getFileNumber(c, side) {
    return side === 'r' ? 9 - c : c + 1;
  }

  function formatCoord(r, c, side) {
    var file = getFileNumber(c, side || 'r');
    return 'hàng ' + (10 - r) + ', lộ ' + file;
  }

  XQ.PIECE_INFO = PIECE_INFO;
  XQ.CHAR_TO_PIECE = CHAR_TO_PIECE;
  XQ.INITIAL_BOARD_ROWS = INITIAL_BOARD_ROWS;
  XQ.createEmptyBoard = createEmptyBoard;
  XQ.parseBoard = parseBoard;
  XQ.createInitialBoard = createInitialBoard;
  XQ.sideName = sideName;
  XQ.oppositeSide = oppositeSide;
  XQ.getPieceLabel = getPieceLabel;
  XQ.getFileNumber = getFileNumber;
  XQ.formatCoord = formatCoord;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = XQ;
  }
})(typeof window !== 'undefined' ? window : globalThis);
