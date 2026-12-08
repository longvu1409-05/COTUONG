(function () {
  'use strict';

  var XQ = window.XQ;
  var STORAGE_KEY = 'ky_dao_progress_v1';
  var LAN_NAME_KEY = 'ky_dao_player_name';
  var LAN_SESSION_KEY = 'ky_dao_lan_session';

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function loadProgress() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        return {
          lessons: parsed.lessons || {},
          puzzles: parsed.puzzles || {}
        };
      }
    } catch (e) {}
    return { lessons: {}, puzzles: {} };
  }

  function saveProgress(prog) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(prog));
    } catch (e) {}
  }

  var state = {
    tab: 'academy',
    progress: loadProgress(),
    labelMode: 'both',
    flipped: false,
    muted: false,

    // Academy state
    academy: {
      lessonIndex: 0,
      chapterFilter: 'all',
      board: null,
      selected: null,
      legalMoves: [],
      lastMove: null,
      overlays: null,
      feedback: null, // { type: 'ok'|'err'|'info', text: string }
      showHint: false
    },

    // Openings state
    openings: {
      openingIndex: 0,
      ply: 0,
      board: null,
      lastMove: null,
      autoPlayTimer: null,
      practiceMode: false,
      selected: null,
      legalMoves: [],
      feedback: null
    },

    // Puzzles state
    puzzles: {
      puzzleIndex: 0,
      stepIndex: 0,
      board: null,
      selected: null,
      legalMoves: [],
      lastMove: null,
      solvedNow: false,
      showHint: false,
      feedback: null,
      busy: false
    },

    // Play vs AI state
    play: {
      mode: 'ai', // 'ai' | '2p'
      difficulty: 'medium',
      humanSide: 'r',
      board: XQ.createInitialBoard(),
      turn: 'r',
      selected: null,
      legalMoves: [],
      lastMove: null,
      history: [], // { boardBefore, move, notation, text, side }
      capturedByRed: [],
      capturedByBlack: [],
      recentHashes: [],
      coachEnabled: true,
      radarEnabled: true,
      coachMessage: null,
      hintOverlay: null,
      hintText: null,
      aiThinking: false,
      gameOver: null
    },

    // Sandbox / Reference state
    sandbox: {
      preset: 'demo', // 'demo' | 'standard' | 'facing'
      board: null,
      selected: null,
      legalMoves: [],
      overlays: { arrows: [], markers: [], zones: [] },
      lastExplanation: null
    },

    // LAN 2-Player Multiplayer state
    lan: {
      isHttp: typeof location !== 'undefined' && (location.protocol === 'http:' || location.protocol === 'https:'),
      ws: null,
      wsStatus: 'disconnected', // 'disconnected' | 'connecting' | 'connected'
      serverInfo: null,
      lobbyRooms: [],
      playerName: (function () {
        try { return localStorage.getItem('ky_dao_player_name') || ''; } catch (e) { return ''; }
      })(),
      sidePref: 'r',
      joinCodeInput: '',
      roomCode: null,
      yourSide: null,
      token: null,
      room: null,
      selected: null,
      legalMoves: [],
      prevMoveCount: 0,
      pendingAutoJoinCode: null,
      errorMsg: null,
      copyNotice: null,
      radarEnabled: false,
      coachEnabled: false,
      coachMessage: null
    }
  };

  var SANDBOX_PRESETS = {
    demo: [
      '....k....',
      '.........',
      '....c....',
      '..p......',
      '....P..p.',
      '....H....',
      '..P...C..',
      '....E....',
      '.....p...',
      '...K.....'
    ],
    standard: XQ.INITIAL_BOARD_ROWS,
    facing: [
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
    ]
  };

  var boardView = null;
  var panelEl = document.getElementById('panelColumn');
  var turnBadgeEl = document.getElementById('turnBadge');
  var statusTextEl = document.getElementById('boardStatusText');

  function cloneOverlay(ov) {
    if (!ov) return { arrows: [], markers: [], zones: [] };
    return {
      arrows: (ov.arrows || []).slice(),
      markers: (ov.markers || []).slice(),
      zones: (ov.zones || []).slice()
    };
  }

  function stopAutoPlay() {
    if (state.openings.autoPlayTimer) {
      clearInterval(state.openings.autoPlayTimer);
      state.openings.autoPlayTimer = null;
    }
  }

  // ==================== INIT MODES ====================
  function initAcademyLesson(idx) {
    state.academy.lessonIndex = idx;
    var lesson = XQ.LESSONS[idx];
    state.academy.board = XQ.parseBoard(lesson.initialBoard);
    state.academy.selected = null;
    state.academy.legalMoves = [];
    state.academy.lastMove = null;
    state.academy.overlays = cloneOverlay(lesson.overlays);
    state.academy.feedback = null;
    state.academy.showHint = false;
  }

  function initOpening(idx) {
    stopAutoPlay();
    state.openings.openingIndex = idx;
    state.openings.ply = 0;
    state.openings.board = XQ.createInitialBoard();
    state.openings.lastMove = null;
    state.openings.selected = null;
    state.openings.legalMoves = [];
    state.openings.feedback = null;
  }

  function setOpeningPly(targetPly) {
    var op = XQ.OPENINGS[state.openings.openingIndex];
    var clamped = Math.max(0, Math.min(op.moves.length, targetPly));
    var b = XQ.createInitialBoard();
    var last = null;
    for (var i = 0; i < clamped; i++) {
      var mv = op.moves[i];
      b = XQ.applyMove(b, mv);
      last = mv;
    }
    state.openings.ply = clamped;
    state.openings.board = b;
    state.openings.lastMove = last;
    state.openings.selected = null;
    state.openings.legalMoves = [];
  }

  function initPuzzle(idx) {
    state.puzzles.puzzleIndex = idx;
    var pz = XQ.PUZZLES[idx];
    state.puzzles.stepIndex = 0;
    state.puzzles.board = XQ.parseBoard(pz.board);
    state.puzzles.selected = null;
    state.puzzles.legalMoves = [];
    state.puzzles.lastMove = null;
    state.puzzles.solvedNow = false;
    state.puzzles.showHint = false;
    state.puzzles.feedback = null;
    state.puzzles.busy = false;
  }

  function initNewPlayGame() {
    var p = state.play;
    p.board = XQ.createInitialBoard();
    p.turn = 'r';
    p.selected = null;
    p.legalMoves = [];
    p.lastMove = null;
    p.history = [];
    p.capturedByRed = [];
    p.capturedByBlack = [];
    p.recentHashes = [XQ.boardHash(p.board, 'r')];
    p.coachMessage = {
      grade: 'info',
      summary: 'Ván đấu bắt đầu! Bên Đỏ đi trước.',
      details: ['Gợi ý khai cuộc: thử đóng Pháo Đầu (P2-5) hoặc nhảy Mã trong (M2.3).']
    };
    p.hintOverlay = null;
    p.hintText = null;
    p.aiThinking = false;
    p.gameOver = null;

    if (p.mode === 'ai' && p.humanSide === 'b') {
      triggerAiTurn();
    }
  }

  function initSandbox(preset) {
    state.sandbox.preset = preset || 'demo';
    state.sandbox.board = XQ.parseBoard(SANDBOX_PRESETS[state.sandbox.preset]);
    state.sandbox.selected = null;
    state.sandbox.legalMoves = [];
    state.sandbox.overlays = { arrows: [], markers: [], zones: [] };
    state.sandbox.lastExplanation = {
      legal: true,
      title: 'Chế độ Thử Luật Tương Tác',
      explanation: 'Hãy bấm chọn BẤT KỲ quân cờ nào (Đỏ hoặc Đen), sau đó bấm vào một ô bất kỳ — kể cả ô phạm luật — để xem giải thích chi tiết tại sao đi được hoặc bị chặn!'
    };
  }

  // ==================== SYNC BOARD VIEW ====================
  function syncBoard() {
    var b, sel = null, legal = [], last = null, checkSide = null, overlays = { arrows: [], markers: [], zones: [] };

    if (state.tab === 'academy') {
      b = state.academy.board;
      sel = state.academy.selected;
      legal = state.academy.legalMoves;
      last = state.academy.lastMove;
      overlays = state.academy.overlays || overlays;
      if (XQ.isInCheck(b, 'r')) checkSide = 'r';
      else if (XQ.isInCheck(b, 'b')) checkSide = 'b';
      updateStatusBar('r', 'Bài học tương tác — Đỏ đi');
    } else if (state.tab === 'openings') {
      var op = XQ.OPENINGS[state.openings.openingIndex];
      b = state.openings.board;
      sel = state.openings.selected;
      legal = state.openings.legalMoves;
      last = state.openings.lastMove;
      var curTurn = (state.openings.ply % 2 === 0) ? 'r' : 'b';
      if (state.openings.ply < op.moves.length && !state.openings.practiceMode) {
        var nextMv = op.moves[state.openings.ply];
        overlays.arrows.push({ from: nextMv.from, to: nextMv.to, color: '#2563eb', dashed: true, label: 'Nước tiếp' });
      }
      updateStatusBar(curTurn, 'Nước ' + state.openings.ply + '/' + op.moves.length + (state.openings.practiceMode ? ' · Chế độ Tập đi' : ''));
    } else if (state.tab === 'puzzles') {
      var pz = XQ.PUZZLES[state.puzzles.puzzleIndex];
      b = state.puzzles.board;
      sel = state.puzzles.selected;
      legal = state.puzzles.legalMoves;
      last = state.puzzles.lastMove;
      if (XQ.isInCheck(b, 'b')) checkSide = 'b';
      if (state.puzzles.showHint && pz.hintArrow && state.puzzles.stepIndex === 0) {
        overlays.arrows.push({ from: pz.hintArrow.from, to: pz.hintArrow.to, color: '#2563eb', label: 'Gợi ý' });
      }
      if (state.puzzles.showHint && state.puzzles.stepIndex > 0 && pz.solution[state.puzzles.stepIndex]) {
        var sm = pz.solution[state.puzzles.stepIndex].move;
        overlays.arrows.push({ from: sm.from, to: sm.to, color: '#2563eb', label: 'Gợi ý' });
      }
      updateStatusBar('r', state.puzzles.solvedNow ? 'Đã giải xong thế cờ!' : ('Còn tối đa ' + (pz.maxMoves - state.puzzles.stepIndex) + ' nước'));
    } else if (state.tab === 'play') {
      var p = state.play;
      b = p.board;
      sel = p.selected;
      legal = p.legalMoves;
      last = p.lastMove;
      if (XQ.isInCheck(b, p.turn)) checkSide = p.turn;
      if (p.hintOverlay) {
        overlays.arrows.push(p.hintOverlay);
      }
      if (p.radarEnabled && !p.gameOver) {
        var threatSide = p.mode === 'ai' ? p.humanSide : p.turn;
        var attacked = XQ.getAttackedPieces(b, threatSide);
        for (var i = 0; i < attacked.length; i++) {
          if (attacked[i].piece.type !== 'K') {
            overlays.markers.push({ r: attacked[i].r, c: attacked[i].c, type: 'danger', text: 'Nguy hiểm' });
          }
        }
      }
      var msg = p.aiThinking ? 'Máy đang tính nước...'
        : (p.gameOver ? p.gameOver.message : (checkSide ? '⚠️ CHIẾU TƯỚNG!' : 'Chọn quân cờ để đi'));
      updateStatusBar(p.turn, msg);
    } else if (state.tab === 'lan') {
      var lan = state.lan;
      if (lan.room && lan.room.board) {
        b = lan.room.board;
        sel = lan.selected;
        legal = lan.legalMoves;
        last = lan.room.lastMove;
        if (XQ.isInCheck(b, lan.room.turn)) checkSide = lan.room.turn;
        if (lan.radarEnabled && !lan.room.gameOver && lan.yourSide) {
          var lanAtt = XQ.getAttackedPieces(b, lan.yourSide);
          for (var li = 0; li < lanAtt.length; li++) {
            if (lanAtt[li].piece.type !== 'K') {
              overlays.markers.push({ r: lanAtt[li].r, c: lanAtt[li].c, type: 'danger', text: 'Nguy hiểm' });
            }
          }
        }
        var lanMsg = lan.room.gameOver
          ? lan.room.gameOver.message
          : ((!lan.room.players.r || !lan.room.players.b)
            ? 'Đang chờ người chơi thứ 2 vào phòng...'
            : (lan.room.turn === lan.yourSide ? 'Đến lượt bạn đi (' + XQ.sideName(lan.yourSide) + ')' : 'Đang đợi đối thủ đi...'));
        updateStatusBar(lan.room.turn, lanMsg);
      } else {
        b = XQ.createInitialBoard();
        updateStatusBar('r', lan.isHttp ? 'Tạo phòng hoặc nhập mã phòng để đấu 2 máy qua LAN' : 'Cần chạy server local (node server.js) để chơi 2 máy');
      }
    } else {
      b = state.sandbox.board;
      sel = state.sandbox.selected;
      legal = state.sandbox.legalMoves;
      overlays = state.sandbox.overlays;
      updateStatusBar('r', 'Bấm quân cờ rồi bấm ô đích bất kỳ để kiểm tra luật');
    }

    boardView.setState({
      board: b,
      selected: sel,
      legalMoves: legal,
      lastMove: last,
      checkSide: checkSide,
      overlays: overlays
    });
  }

  function updateStatusBar(turn, text) {
    turnBadgeEl.className = 'turn-badge ' + (turn === 'r' ? 'red' : 'black');
    turnBadgeEl.textContent = turn === 'r' ? '🔴 Lượt Đỏ' : '⚫ Lượt Đen';
    statusTextEl.textContent = text;
  }

  // ==================== BOARD CLICK HANDLERS ====================
  function handleBoardClick(r, c) {
    if (state.tab === 'academy') onAcademyClick(r, c);
    else if (state.tab === 'openings') onOpeningClick(r, c);
    else if (state.tab === 'puzzles') onPuzzleClick(r, c);
    else if (state.tab === 'play') onPlayClick(r, c);
    else if (state.tab === 'lan') onLanClick(r, c);
    else if (state.tab === 'sandbox') onSandboxClick(r, c);
  }

  function onAcademyClick(r, c) {
    var ac = state.academy;
    var lesson = XQ.LESSONS[ac.lessonIndex];
    var task = lesson.tasks[0];
    var clicked = ac.board[r][c];

    if (ac.selected) {
      if (ac.selected.r === r && ac.selected.c === c) {
        ac.selected = null;
        ac.legalMoves = [];
        syncBoard();
        return;
      }
      if (clicked && clicked.side === 'r') {
        ac.selected = { r: r, c: c };
        ac.legalMoves = XQ.getLegalMoves(ac.board, r, c);
        XQ.SoundFX.playSelect();
        syncBoard();
        return;
      }
      var legalMove = XQ.isMoveLegal(ac.board, ac.selected.r, ac.selected.c, r, c);
      if (!legalMove) {
        var exp = XQ.explainMoveRule(ac.board, ac.selected.r, ac.selected.c, r, c);
        XQ.SoundFX.playError();
        ac.feedback = { type: 'err', text: exp.title + ': ' + exp.explanation };
        ac.overlays = {
          arrows: lesson.overlays ? (lesson.overlays.arrows || []) : [],
          markers: exp.markers || [],
          zones: exp.zones || []
        };
        syncBoard();
        renderPanel();
        return;
      }

      var after = XQ.applyMove(ac.board, legalMove);
      var verdict = task.validate(ac.board, legalMove, after);
      ac.board = after;
      ac.lastMove = legalMove;
      ac.selected = null;
      ac.legalMoves = [];
      if (verdict.ok) {
        XQ.SoundFX.playVictory();
        ac.feedback = { type: 'ok', text: verdict.message };
        ac.overlays = { arrows: [], markers: [], zones: [] };
        state.progress.lessons[lesson.id] = true;
        saveProgress(state.progress);
      } else {
        XQ.SoundFX.playMove();
        ac.feedback = { type: 'err', text: verdict.message + ' Hãy bấm "Làm lại" để thử lại nhé.' };
      }
      syncBoard();
      renderPanel();
      return;
    }

    if (clicked && clicked.side === 'r') {
      ac.selected = { r: r, c: c };
      ac.legalMoves = XQ.getLegalMoves(ac.board, r, c);
      XQ.SoundFX.playSelect();
      syncBoard();
    }
  }

  function onOpeningClick(r, c) {
    var opState = state.openings;
    if (!opState.practiceMode) return;
    var op = XQ.OPENINGS[opState.openingIndex];
    if (opState.ply >= op.moves.length) return;
    if (opState.ply % 2 !== 0) return; // Red's turn to practice

    var clicked = opState.board[r][c];
    if (opState.selected) {
      if (opState.selected.r === r && opState.selected.c === c) {
        opState.selected = null;
        opState.legalMoves = [];
        syncBoard();
        return;
      }
      if (clicked && clicked.side === 'r') {
        opState.selected = { r: r, c: c };
        opState.legalMoves = XQ.getLegalMoves(opState.board, r, c);
        XQ.SoundFX.playSelect();
        syncBoard();
        return;
      }
      var expected = op.moves[opState.ply];
      if (opState.selected.r === expected.from[0] && opState.selected.c === expected.from[1] &&
          r === expected.to[0] && c === expected.to[1]) {
        opState.board = XQ.applyMove(opState.board, expected);
        opState.lastMove = expected;
        opState.ply++;
        opState.selected = null;
        opState.legalMoves = [];
        XQ.SoundFX.playMove();
        opState.feedback = { type: 'ok', text: 'Chuẩn bài! ' + expected.comment };
        syncBoard();
        renderPanel();

        // Auto-play Black's response
        if (opState.ply < op.moves.length) {
          setTimeout(function () {
            if (state.tab !== 'openings' || !state.openings.practiceMode) return;
            var reply = op.moves[opState.ply];
            if (!reply) return;
            opState.board = XQ.applyMove(opState.board, reply);
            opState.lastMove = reply;
            opState.ply++;
            XQ.SoundFX.playMove();
            if (opState.ply >= op.moves.length) {
              opState.feedback = { type: 'ok', text: '🎉 Hoàn thành toàn bộ biến khai cuộc "' + op.name + '"!' };
              XQ.SoundFX.playVictory();
            }
            syncBoard();
            renderPanel();
          }, 420);
        }
      } else {
        XQ.SoundFX.playError();
        var fmt = XQ.formatMoveVietnamese(opState.board, expected);
        opState.feedback = { type: 'err', text: 'Chưa đúng nước lý thuyết của thế trận này! Hãy thử đi nước ' + fmt.notation + ' (' + fmt.text + ').' };
        syncBoard();
        renderPanel();
      }
      return;
    }

    if (clicked && clicked.side === 'r') {
      opState.selected = { r: r, c: c };
      opState.legalMoves = XQ.getLegalMoves(opState.board, r, c);
      XQ.SoundFX.playSelect();
      syncBoard();
    }
  }

  function onPuzzleClick(r, c) {
    var pzs = state.puzzles;
    if (pzs.solvedNow || pzs.busy) return;
    var pz = XQ.PUZZLES[pzs.puzzleIndex];
    var clicked = pzs.board[r][c];

    if (pzs.selected) {
      if (pzs.selected.r === r && pzs.selected.c === c) {
        pzs.selected = null;
        pzs.legalMoves = [];
        syncBoard();
        return;
      }
      if (clicked && clicked.side === 'r') {
        pzs.selected = { r: r, c: c };
        pzs.legalMoves = XQ.getLegalMoves(pzs.board, r, c);
        XQ.SoundFX.playSelect();
        syncBoard();
        return;
      }
      var legalMove = XQ.isMoveLegal(pzs.board, pzs.selected.r, pzs.selected.c, r, c);
      if (!legalMove) {
        var exp = XQ.explainMoveRule(pzs.board, pzs.selected.r, pzs.selected.c, r, c);
        XQ.SoundFX.playError();
        pzs.feedback = { type: 'err', text: exp.title + ': ' + exp.explanation };
        syncBoard();
        renderPanel();
        return;
      }

      var nextBoard = XQ.applyMove(pzs.board, legalMove);
      var nextStatus = XQ.getGameStatus(nextBoard, 'b');
      var expectedStep = pz.solution[pzs.stepIndex];
      var isExact = expectedStep &&
        legalMove.from[0] === expectedStep.move.from[0] &&
        legalMove.from[1] === expectedStep.move.from[1] &&
        legalMove.to[0] === expectedStep.move.to[0] &&
        legalMove.to[1] === expectedStep.move.to[1];

      // Accept ANY immediate checkmate even if alternative line!
      if (nextStatus.status === 'checkmate') {
        pzs.board = nextBoard;
        pzs.lastMove = legalMove;
        pzs.selected = null;
        pzs.legalMoves = [];
        pzs.solvedNow = true;
        state.progress.puzzles[pz.id] = true;
        saveProgress(state.progress);
        XQ.SoundFX.playVictory();
        pzs.feedback = { type: 'ok', text: '🏆 CHIẾU BÍ! ' + pz.explanation };
        syncBoard();
        renderPanel();
        return;
      }

      if (isExact && expectedStep.reply) {
        pzs.board = nextBoard;
        pzs.lastMove = legalMove;
        pzs.selected = null;
        pzs.legalMoves = [];
        pzs.busy = true;
        XQ.SoundFX.playCheck();
        pzs.feedback = { type: 'info', text: 'Chính xác! Đen buộc phải ứng phó...' };
        syncBoard();
        renderPanel();

        setTimeout(function () {
          if (state.tab !== 'puzzles') return;
          var reply = expectedStep.reply;
          pzs.board = XQ.applyMove(pzs.board, reply);
          pzs.lastMove = reply;
          pzs.stepIndex++;
          pzs.busy = false;
          pzs.feedback = { type: 'info', text: 'Đến lượt bạn tung đòn quyết định!' };
          XQ.SoundFX.playMove();
          syncBoard();
          renderPanel();
        }, 420);
        return;
      }

      // Wrong tactical move
      XQ.SoundFX.playError();
      pzs.selected = null;
      pzs.legalMoves = [];
      pzs.feedback = { type: 'err', text: 'Nước này chưa giải được thế cờ (đối phương còn đường thoát). Hãy thử nước khác hoặc bấm Gợi ý!' };
      syncBoard();
      renderPanel();
      return;
    }

    if (clicked && clicked.side === 'r') {
      pzs.selected = { r: r, c: c };
      pzs.legalMoves = XQ.getLegalMoves(pzs.board, r, c);
      XQ.SoundFX.playSelect();
      syncBoard();
    }
  }

  function executePlayMove(move) {
    var p = state.play;
    var boardBefore = p.board;
    var fmt = XQ.formatMoveVietnamese(boardBefore, move);
    var cap = move.captured || boardBefore[move.to[0]][move.to[1]];

    if (cap) {
      if (p.turn === 'r') p.capturedByRed.push(cap);
      else p.capturedByBlack.push(cap);
    }

    if (p.coachEnabled && (p.mode === '2p' || p.turn === p.humanSide)) {
      p.coachMessage = XQ.analyzeMoveForCoach(boardBefore, move, p.turn);
    }

    p.board = XQ.applyMove(boardBefore, move);
    p.lastMove = move;
    p.selected = null;
    p.legalMoves = [];
    p.hintOverlay = null;
    p.hintText = null;
    p.history.push({
      boardBefore: boardBefore,
      move: move,
      notation: fmt.notation,
      text: fmt.text,
      side: p.turn
    });

    p.turn = XQ.oppositeSide(p.turn);
    p.recentHashes.push(XQ.boardHash(p.board, p.turn));
    if (p.recentHashes.length > 16) p.recentHashes.shift();

    var status = XQ.getGameStatus(p.board, p.turn);
    if (status.status === 'checkmate' || status.status === 'stalemate') {
      var winText = status.winner === 'r' ? 'ĐỎ THẮNG' : 'ĐEN THẮNG';
      var reason = status.status === 'checkmate' ? 'Chiếu bí' : 'Đối phương hết nước đi (Bí cờ)';
      p.gameOver = {
        winner: status.winner,
        message: '🏆 ' + winText + ' — ' + reason + '!'
      };
      XQ.SoundFX.playVictory();
    } else if (status.status === 'check') {
      XQ.SoundFX.playCheck();
    } else if (cap) {
      XQ.SoundFX.playCapture();
    } else {
      XQ.SoundFX.playMove();
    }

    syncBoard();
    renderPanel();

    if (!p.gameOver && p.mode === 'ai' && p.turn !== p.humanSide) {
      triggerAiTurn();
    }
  }

  function triggerAiTurn() {
    var p = state.play;
    p.aiThinking = true;
    syncBoard();
    renderPanel();

    setTimeout(function () {
      if (p.gameOver || p.mode !== 'ai' || p.turn === p.humanSide) {
        p.aiThinking = false;
        return;
      }
      var res = XQ.findBestMove(p.board, p.turn, p.difficulty, p.recentHashes);
      p.aiThinking = false;
      if (res && res.move) {
        executePlayMove(res.move);
      } else {
        syncBoard();
        renderPanel();
      }
    }, 110);
  }

  function onPlayClick(r, c) {
    var p = state.play;
    if (p.gameOver || p.aiThinking) return;
    if (p.mode === 'ai' && p.turn !== p.humanSide) return;

    var clicked = p.board[r][c];
    if (p.selected) {
      if (p.selected.r === r && p.selected.c === c) {
        p.selected = null;
        p.legalMoves = [];
        syncBoard();
        return;
      }
      if (clicked && clicked.side === p.turn) {
        p.selected = { r: r, c: c };
        p.legalMoves = XQ.getLegalMoves(p.board, r, c);
        XQ.SoundFX.playSelect();
        syncBoard();
        return;
      }
      var legalMove = XQ.isMoveLegal(p.board, p.selected.r, p.selected.c, r, c);
      if (!legalMove) {
        var exp = XQ.explainMoveRule(p.board, p.selected.r, p.selected.c, r, c);
        XQ.SoundFX.playError();
        p.coachMessage = {
          grade: 'warning',
          summary: 'Nước đi không hợp lệ: ' + exp.title,
          details: [exp.explanation]
        };
        syncBoard();
        renderPanel();
        return;
      }
      executePlayMove(legalMove);
      return;
    }

    if (clicked && clicked.side === p.turn) {
      p.selected = { r: r, c: c };
      p.legalMoves = XQ.getLegalMoves(p.board, r, c);
      XQ.SoundFX.playSelect();
      syncBoard();
    }
  }

  function onSandboxClick(r, c) {
    var sb = state.sandbox;
    var clicked = sb.board[r][c];

    if (sb.selected) {
      if (sb.selected.r === r && sb.selected.c === c) {
        sb.selected = null;
        sb.legalMoves = [];
        sb.overlays = { arrows: [], markers: [], zones: [] };
        syncBoard();
        renderPanel();
        return;
      }
      var exp = XQ.explainMoveRule(sb.board, sb.selected.r, sb.selected.c, r, c);
      sb.lastExplanation = exp;
      if (exp.legal) {
        XQ.SoundFX.playMove();
        sb.board = XQ.applyMove(sb.board, { from: [sb.selected.r, sb.selected.c], to: [r, c] });
        sb.selected = null;
        sb.legalMoves = [];
        sb.overlays = { arrows: [], markers: exp.markers || [], zones: exp.zones || [] };
      } else {
        XQ.SoundFX.playError();
        sb.overlays = {
          arrows: [{ from: [sb.selected.r, sb.selected.c], to: [r, c], color: '#dc2626', dashed: true, label: 'Phạm luật' }],
          markers: exp.markers || [],
          zones: exp.zones || []
        };
      }
      syncBoard();
      renderPanel();
      return;
    }

    if (clicked) {
      sb.selected = { r: r, c: c };
      sb.legalMoves = XQ.getLegalMoves(sb.board, r, c);
      sb.overlays = { arrows: [], markers: [], zones: [] };
      var info = XQ.PIECE_INFO[clicked.type];
      sb.lastExplanation = {
        legal: true,
        title: 'Đã chọn ' + info.viet + ' (' + XQ.sideName(clicked.side) + ') — ' + sb.legalMoves.length + ' nước hợp lệ',
        explanation: info.role + '. Hãy bấm vào chấm xanh để đi, hoặc bấm vào BẤT KỲ ô nào khác để xem tại sao ô đó bị chặn!'
      };
      XQ.SoundFX.playSelect();
      syncBoard();
      renderPanel();
    }
  }

  // ==================== LAN MULTIPLAYER CLIENT ====================
  function saveLanSession(code, token) {
    try {
      if (code && token) {
        sessionStorage.setItem(LAN_SESSION_KEY, JSON.stringify({ code: code, token: token }));
      } else {
        sessionStorage.removeItem(LAN_SESSION_KEY);
      }
    } catch (e) {}
  }

  function loadLanSession() {
    try {
      var raw = sessionStorage.getItem(LAN_SESSION_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) { return null; }
  }

  function fetchServerInfo() {
    if (!state.lan.isHttp || typeof fetch !== 'function') return;
    fetch('/api/server-info')
      .then(function (r) { return r.json(); })
      .then(function (info) {
        state.lan.serverInfo = info;
        if (info.rooms) state.lan.lobbyRooms = info.rooms;
        if (state.tab === 'lan') renderPanel();
      })
      .catch(function () {});
  }

  function sendLanMsg(obj) {
    var ws = state.lan.ws;
    if (ws && ws.readyState === 1) {
      ws.send(JSON.stringify(obj));
      return true;
    }
    return false;
  }

  function connectLanWs() {
    var lan = state.lan;
    if (!lan.isHttp || typeof WebSocket === 'undefined') return;
    if (lan.ws && (lan.ws.readyState === 0 || lan.ws.readyState === 1)) return;

    lan.wsStatus = 'connecting';
    var proto = location.protocol === 'https:' ? 'wss://' : 'ws://';
    var ws = new WebSocket(proto + location.host);
    lan.ws = ws;

    ws.addEventListener('open', function () {
      lan.wsStatus = 'connected';
      lan.errorMsg = null;
      fetchServerInfo();

      if (lan.pendingAutoJoinCode) {
        var codeToJoin = lan.pendingAutoJoinCode;
        lan.pendingAutoJoinCode = null;
        sendLanMsg({
          type: 'join_room',
          code: codeToJoin,
          name: lan.playerName || 'Máy 2'
        });
      } else {
        var saved = loadLanSession();
        if (saved && saved.code && saved.token && !lan.roomCode) {
          sendLanMsg({
            type: 'join_room',
            code: saved.code,
            token: saved.token,
            name: lan.playerName || undefined
          });
        } else {
          sendLanMsg({ type: 'get_lobby' });
        }
      }
      if (state.tab === 'lan') renderPanel();
    });

    ws.addEventListener('message', function (ev) {
      try {
        var msg = JSON.parse(ev.data);
        handleLanMessage(msg);
      } catch (e) {}
    });

    ws.addEventListener('close', function () {
      lan.wsStatus = 'disconnected';
      lan.ws = null;
      if (state.tab === 'lan') renderPanel();
      setTimeout(function () {
        if (state.tab === 'lan' || state.lan.roomCode) {
          connectLanWs();
        }
      }, 2200);
    });
  }

  function handleLanMessage(msg) {
    var lan = state.lan;
    if (msg.type === 'lobby_update') {
      lan.lobbyRooms = msg.rooms || [];
      if (state.tab === 'lan') renderPanel();
      return;
    }

    if (msg.type === 'joined') {
      var prevSide = lan.yourSide;
      lan.roomCode = msg.code;
      lan.yourSide = msg.side;
      lan.token = msg.token;
      lan.errorMsg = null;
      saveLanSession(msg.code, msg.token);
      if (msg.side !== prevSide) {
        state.flipped = (msg.side === 'b');
        boardView.setFlipped(state.flipped);
      }
      return;
    }

    if (msg.type === 'left_room') {
      lan.roomCode = null;
      lan.yourSide = null;
      lan.token = null;
      lan.room = null;
      lan.selected = null;
      lan.legalMoves = [];
      lan.prevMoveCount = 0;
      saveLanSession(null, null);
      if (state.tab === 'lan') {
        syncBoard();
        renderPanel();
      }
      return;
    }

    if (msg.type === 'error_msg') {
      lan.errorMsg = msg.message;
      XQ.SoundFX.playError();
      if (lan.pendingAutoJoinCode) lan.pendingAutoJoinCode = null;
      // If stored session failed to rejoin, clear stale session
      if (msg.message && msg.message.indexOf('Không tìm thấy phòng') !== -1) {
        saveLanSession(null, null);
      }
      if (state.tab === 'lan') renderPanel();
      return;
    }

    if (msg.type === 'room_state') {
      var prevCount = lan.prevMoveCount || 0;
      var newCount = (msg.history && msg.history.length) || 0;
      var oldSide = lan.yourSide;
      lan.room = msg;
      lan.roomCode = msg.code;
      lan.yourSide = msg.yourSide;
      lan.selected = null;
      lan.legalMoves = [];
      lan.errorMsg = null;
      lan.prevMoveCount = newCount;

      if (msg.yourSide && msg.yourSide !== oldSide) {
        state.flipped = (msg.yourSide === 'b');
        boardView.setFlipped(state.flipped);
      }

      if (newCount > prevCount) {
        var lastHist = msg.history[newCount - 1];
        if (msg.gameOver) {
          XQ.SoundFX.playVictory();
        } else if (XQ.isInCheck(msg.board, msg.turn)) {
          XQ.SoundFX.playCheck();
        } else if (lastHist && lastHist.captured) {
          XQ.SoundFX.playCapture();
        } else {
          XQ.SoundFX.playMove();
        }
      }

      if (state.tab === 'lan') {
        syncBoard();
        renderPanel();
      }
    }
  }

  function onLanClick(r, c) {
    var lan = state.lan;
    if (!lan.room || !lan.yourSide) return;
    var room = lan.room;
    if (room.gameOver) return;
    if (!room.players.r || !room.players.b) {
      lan.errorMsg = 'Vui lòng chờ người chơi thứ 2 vào phòng rồi mới bắt đầu đi!';
      renderPanel();
      return;
    }
    if (room.turn !== lan.yourSide) {
      XQ.SoundFX.playError();
      lan.errorMsg = 'Đang là lượt của đối thủ (' + XQ.sideName(room.turn) + ').';
      renderPanel();
      return;
    }

    var clicked = room.board[r][c];
    if (lan.selected) {
      if (lan.selected.r === r && lan.selected.c === c) {
        lan.selected = null;
        lan.legalMoves = [];
        syncBoard();
        return;
      }
      if (clicked && clicked.side === lan.yourSide) {
        lan.selected = { r: r, c: c };
        lan.legalMoves = XQ.getLegalMoves(room.board, r, c);
        XQ.SoundFX.playSelect();
        syncBoard();
        return;
      }
      var legalMove = XQ.isMoveLegal(room.board, lan.selected.r, lan.selected.c, r, c);
      if (!legalMove) {
        var exp = XQ.explainMoveRule(room.board, lan.selected.r, lan.selected.c, r, c);
        XQ.SoundFX.playError();
        lan.errorMsg = exp.title + ': ' + exp.explanation;
        renderPanel();
        return;
      }
      lan.errorMsg = null;
      if (lan.coachEnabled) {
        lan.coachMessage = XQ.analyzeMoveForCoach(room.board, legalMove, lan.yourSide);
      }
      sendLanMsg({ type: 'move', from: legalMove.from, to: legalMove.to });
      lan.selected = null;
      lan.legalMoves = [];
      syncBoard();
      return;
    }

    if (clicked && clicked.side === lan.yourSide) {
      lan.selected = { r: r, c: c };
      lan.legalMoves = XQ.getLegalMoves(room.board, r, c);
      lan.errorMsg = null;
      XQ.SoundFX.playSelect();
      syncBoard();
    }
  }

  // ==================== RENDER PANELS ====================
  function renderPanel() {
    if (state.tab === 'academy') renderAcademyPanel();
    else if (state.tab === 'openings') renderOpeningsPanel();
    else if (state.tab === 'puzzles') renderPuzzlesPanel();
    else if (state.tab === 'play') renderPlayPanel();
    else if (state.tab === 'lan') renderLanPanel();
    else renderSandboxPanel();
  }

  function renderAcademyPanel() {
    var ac = state.academy;
    var lesson = XQ.LESSONS[ac.lessonIndex];
    var doneCount = Object.keys(state.progress.lessons).filter(function (k) { return state.progress.lessons[k]; }).length;
    var total = XQ.LESSONS.length;
    var pct = Math.round((doneCount / total) * 100);

    var filtered = XQ.LESSONS.map(function (l, idx) { return { l: l, idx: idx }; })
      .filter(function (item) {
        return ac.chapterFilter === 'all' || String(item.l.chapter) === String(ac.chapterFilter);
      });

    var chipsHtml = filtered.map(function (item) {
      var isDone = !!state.progress.lessons[item.l.id];
      var isActive = item.idx === ac.lessonIndex;
      return '<button class="item-chip ' + (isActive ? 'active' : '') + ' ' + (isDone ? 'completed' : '') + '" data-lesson-idx="' + item.idx + '">' +
        '<span>' + item.l.title + '</span>' +
        (isDone ? '<span class="badge badge-done">✓</span>' : '') +
        '</button>';
    }).join('');

    var task = lesson.tasks[0];
    var fbHtml = ac.feedback
      ? '<div class="feedback-banner ' + ac.feedback.type + '">' + ac.feedback.text + '</div>'
      : '';
    var hintHtml = ac.showHint
      ? '<div class="feedback-banner info">💡 <strong>Gợi ý:</strong> ' + task.hint + '</div>'
      : '';

    panelEl.innerHTML = [
      '<div class="card">',
      '  <div class="card-header">',
      '    <div><h2 class="card-title">Lộ Trình Học Cờ Tướng (4 Chương)</h2>',
      '    <p class="subtitle">Học từ con số 0 đến sát pháp thực chiến qua bài tập trực tiếp trên bàn cờ</p></div>',
      '    <div class="progress-wrap"><span>' + doneCount + '/' + total + ' bài</span>',
      '      <div class="progress-track"><div class="progress-fill" style="width:' + pct + '%"></div></div>',
      '    </div>',
      '  </div>',
      '  <div class="btn-row" style="margin-top:0">',
      '    <button class="btn ' + (ac.chapterFilter === 'all' ? 'btn-primary' : '') + '" data-chap="all">Tất cả (16)</button>',
      '    <button class="btn ' + (ac.chapterFilter === '1' ? 'btn-primary' : '') + '" data-chap="1">Ch.1: Quân cờ</button>',
      '    <button class="btn ' + (ac.chapterFilter === '2' ? 'btn-primary' : '') + '" data-chap="2">Ch.2: Luật &amp; Chiếu</button>',
      '    <button class="btn ' + (ac.chapterFilter === '3' ? 'btn-primary' : '') + '" data-chap="3">Ch.3: Sát pháp</button>',
      '    <button class="btn ' + (ac.chapterFilter === '4' ? 'btn-primary' : '') + '" data-chap="4">Ch.4: Khai/Tàn</button>',
      '  </div>',
      '  <div class="lesson-nav-grid">' + chipsHtml + '</div>',
      '</div>',

      '<div class="card">',
      '  <div class="card-header">',
      '    <div><div style="font-size:0.78rem;font-weight:700;color:#b45309">' + lesson.chapterTitle + '</div>',
      '    <h3 class="card-title">' + lesson.title + '</h3>',
      '    <p class="subtitle">' + lesson.subtitle + '</p></div>',
      '    <div class="btn-row" style="margin-top:0">',
      '      <button class="btn" id="prevLessonBtn" ' + (ac.lessonIndex === 0 ? 'disabled' : '') + '>◀ Bài trước</button>',
      '      <button class="btn btn-primary" id="nextLessonBtn" ' + (ac.lessonIndex >= total - 1 ? 'disabled' : '') + '>Bài tiếp ▶</button>',
      '    </div>',
      '  </div>',
      lesson.theoryHtml,
      '  <div class="task-box">',
      '    <div class="task-box-title">🎯 Thực hành ngay trên bàn cờ</div>',
      '    <div style="font-size:0.92rem;line-height:1.5">' + task.prompt + '</div>',
      '    <div class="btn-row">',
      '      <button class="btn btn-amber" id="lessonHintBtn">💡 Xem gợi ý</button>',
      '      <button class="btn" id="lessonResetBtn">🔄 Làm lại bài này</button>',
      '    </div>',
      hintHtml,
      fbHtml,
      '  </div>',
      '</div>'
    ].join('');

    panelEl.querySelectorAll('[data-chap]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        ac.chapterFilter = btn.getAttribute('data-chap');
        renderPanel();
      });
    });
    panelEl.querySelectorAll('[data-lesson-idx]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        initAcademyLesson(Number(btn.getAttribute('data-lesson-idx')));
        syncBoard();
        renderPanel();
      });
    });
    document.getElementById('prevLessonBtn').addEventListener('click', function () {
      if (ac.lessonIndex > 0) {
        initAcademyLesson(ac.lessonIndex - 1);
        syncBoard();
        renderPanel();
      }
    });
    document.getElementById('nextLessonBtn').addEventListener('click', function () {
      if (ac.lessonIndex < total - 1) {
        initAcademyLesson(ac.lessonIndex + 1);
        syncBoard();
        renderPanel();
      }
    });
    document.getElementById('lessonHintBtn').addEventListener('click', function () {
      ac.showHint = !ac.showHint;
      if (ac.showHint && task.solutionMove) {
        ac.overlays = cloneOverlay(lesson.overlays);
        ac.overlays.arrows.push({ from: task.solutionMove.from, to: task.solutionMove.to, color: '#2563eb', label: 'Gợi ý' });
      }
      syncBoard();
      renderPanel();
    });
    document.getElementById('lessonResetBtn').addEventListener('click', function () {
      initAcademyLesson(ac.lessonIndex);
      syncBoard();
      renderPanel();
    });
  }

  function renderOpeningsPanel() {
    var ops = state.openings;
    var op = XQ.OPENINGS[ops.openingIndex];

    var listHtml = XQ.OPENINGS.map(function (item, idx) {
      return '<button class="item-chip ' + (idx === ops.openingIndex ? 'active' : '') + '" data-op-idx="' + idx + '">' +
        '<span>' + item.name + '</span><span style="font-size:0.75rem;color:#92400e">' + item.hanzi + '</span></button>';
    }).join('');

    var tempBoard = XQ.createInitialBoard();
    var movesHtml = op.moves.map(function (mv, idx) {
      var fmt = XQ.formatMoveVietnamese(tempBoard, mv);
      tempBoard = XQ.applyMove(tempBoard, mv);
      var isCurrent = (idx + 1 === ops.ply);
      return '<button class="btn ' + (isCurrent ? 'btn-primary' : '') + '" style="padding:5px 9px;font-size:0.8rem" data-ply="' + (idx + 1) + '">' +
        (idx + 1) + '. ' + (idx % 2 === 0 ? 'Đỏ ' : 'Đen ') + fmt.notation + '</button>';
    }).join('');

    var curComment = ops.ply === 0
      ? 'Bàn cờ xuất phát. Bấm "Tiến ▶" để xem từng nước đi hoặc bật "Tập đi theo khai cuộc" để tự tay điều quân Đỏ!'
      : op.moves[ops.ply - 1].comment;

    var fbHtml = ops.feedback
      ? '<div class="feedback-banner ' + ops.feedback.type + '">' + ops.feedback.text + '</div>'
      : '';

    panelEl.innerHTML = [
      '<div class="card">',
      '  <div class="card-header"><div><h2 class="card-title">Thư Viện Khai Cuộc Kinh Điển</h2>',
      '  <p class="subtitle">6 thế trận nền tảng nhất — học cách mở cờ bài bản và tập đi trực tiếp</p></div></div>',
      '  <div class="lesson-nav-grid">' + listHtml + '</div>',
      '</div>',

      '<div class="card">',
      '  <div class="card-header">',
      '    <div><h3 class="card-title">' + op.name + ' <span style="color:#92400e;font-weight:500">(' + op.hanzi + ')</span></h3>',
      '    <p class="subtitle">' + op.difficulty + ' · ' + op.style + '</p></div>',
      '  </div>',
      '  <div class="theory-block"><h4>📖 Ý đồ chiến lược</h4><div style="font-size:0.9rem;line-height:1.5">' + op.overview + '</div>',
      '  <div style="font-size:0.86rem;margin-top:6px"><strong>Ưu điểm:</strong> ' + op.pros + '<br/><strong>Lưu ý:</strong> ' + op.cons + '</div></div>',
      '  <div class="btn-row">',
      '    <button class="btn" id="opFirstBtn">⏮ Đầu</button>',
      '    <button class="btn" id="opPrevBtn">◀ Lùi</button>',
      '    <button class="btn btn-primary" id="opNextBtn">Tiến ▶</button>',
      '    <button class="btn" id="opLastBtn">⏭ Cuối</button>',
      '    <button class="btn btn-amber" id="opAutoBtn">' + (ops.autoPlayTimer ? '⏸ Dừng' : '▶ Tự động') + '</button>',
      '    <button class="btn ' + (ops.practiceMode ? 'btn-success' : '') + '" id="opPracticeBtn">' + (ops.practiceMode ? '✅ Đang tập đi (Tắt)' : '🎯 Tập đi bên Đỏ') + '</button>',
      '  </div>',
      '  <div class="feedback-banner info" style="margin-top:12px"><strong>Nước ' + ops.ply + '/' + op.moves.length + ':</strong> ' + curComment + '</div>',
      fbHtml,
      '  <div class="btn-row" style="margin-top:10px">' + movesHtml + '</div>',
      '</div>'
    ].join('');

    panelEl.querySelectorAll('[data-op-idx]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        initOpening(Number(btn.getAttribute('data-op-idx')));
        syncBoard();
        renderPanel();
      });
    });
    panelEl.querySelectorAll('[data-ply]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        stopAutoPlay();
        ops.practiceMode = false;
        setOpeningPly(Number(btn.getAttribute('data-ply')));
        syncBoard();
        renderPanel();
      });
    });
    document.getElementById('opFirstBtn').addEventListener('click', function () {
      stopAutoPlay();
      setOpeningPly(0);
      ops.feedback = null;
      syncBoard();
      renderPanel();
    });
    document.getElementById('opPrevBtn').addEventListener('click', function () {
      stopAutoPlay();
      setOpeningPly(ops.ply - 1);
      syncBoard();
      renderPanel();
    });
    document.getElementById('opNextBtn').addEventListener('click', function () {
      stopAutoPlay();
      setOpeningPly(ops.ply + 1);
      XQ.SoundFX.playMove();
      syncBoard();
      renderPanel();
    });
    document.getElementById('opLastBtn').addEventListener('click', function () {
      stopAutoPlay();
      setOpeningPly(op.moves.length);
      syncBoard();
      renderPanel();
    });
    document.getElementById('opAutoBtn').addEventListener('click', function () {
      if (ops.autoPlayTimer) {
        stopAutoPlay();
        renderPanel();
        return;
      }
      ops.practiceMode = false;
      if (ops.ply >= op.moves.length) setOpeningPly(0);
      ops.autoPlayTimer = setInterval(function () {
        if (ops.ply >= op.moves.length) {
          stopAutoPlay();
          renderPanel();
          return;
        }
        setOpeningPly(ops.ply + 1);
        XQ.SoundFX.playMove();
        syncBoard();
        renderPanel();
      }, 1150);
      renderPanel();
    });
    document.getElementById('opPracticeBtn').addEventListener('click', function () {
      stopAutoPlay();
      ops.practiceMode = !ops.practiceMode;
      ops.feedback = null;
      if (ops.practiceMode) {
        setOpeningPly(0);
        ops.feedback = { type: 'info', text: 'Hãy cầm quân Đỏ và đi các nước chuẩn theo khai cuộc "' + op.name + '". Máy sẽ tự đi quân Đen đối đáp!' };
      }
      syncBoard();
      renderPanel();
    });
  }

  function renderPuzzlesPanel() {
    var pzs = state.puzzles;
    var pz = XQ.PUZZLES[pzs.puzzleIndex];
    var solvedCount = Object.keys(state.progress.puzzles).filter(function (k) { return state.progress.puzzles[k]; }).length;
    var total = XQ.PUZZLES.length;
    var pct = Math.round((solvedCount / total) * 100);

    var chipsHtml = XQ.PUZZLES.map(function (item, idx) {
      var isDone = !!state.progress.puzzles[item.id];
      var cls = item.difficulty === 'Dễ' ? 'badge-easy' : (item.difficulty === 'Trung bình' ? 'badge-medium' : 'badge-hard');
      return '<button class="item-chip ' + (idx === pzs.puzzleIndex ? 'active' : '') + ' ' + (isDone ? 'completed' : '') + '" data-pz-idx="' + idx + '">' +
        '<span>' + item.title + '</span>' +
        '<span class="badge ' + cls + '">' + (isDone ? '✓' : item.difficulty) + '</span></button>';
    }).join('');

    var diffCls = pz.difficulty === 'Dễ' ? 'badge-easy' : (pz.difficulty === 'Trung bình' ? 'badge-medium' : 'badge-hard');
    var fbHtml = pzs.feedback
      ? '<div class="feedback-banner ' + pzs.feedback.type + '">' + pzs.feedback.text + '</div>'
      : '';
    var hintHtml = pzs.showHint
      ? '<div class="feedback-banner info">💡 <strong>Gợi ý:</strong> ' + pz.hintText + '</div>'
      : '';

    panelEl.innerHTML = [
      '<div class="card">',
      '  <div class="card-header">',
      '    <div><h2 class="card-title">Luyện Tập Cờ Thế Sát Cục</h2>',
      '    <p class="subtitle">12 thế cờ từ sát chiêu 1 nước đến thí quân liên hoàn 3 nước</p></div>',
      '    <div class="progress-wrap"><span>' + solvedCount + '/' + total + ' thế</span>',
      '      <div class="progress-track"><div class="progress-fill" style="width:' + pct + '%"></div></div>',
      '    </div>',
      '  </div>',
      '  <div class="lesson-nav-grid">' + chipsHtml + '</div>',
      '</div>',

      '<div class="card">',
      '  <div class="card-header">',
      '    <div><h3 class="card-title">' + pz.title + ' <span class="badge ' + diffCls + '">' + pz.difficulty + '</span></h3>',
      '    <p class="subtitle">Chủ đề: ' + pz.theme + '</p></div>',
      '    <div class="btn-row" style="margin-top:0">',
      '      <button class="btn" id="pzResetBtn">🔄 Giải lại</button>',
      '      <button class="btn btn-primary" id="pzNextBtn" ' + (pzs.puzzleIndex >= total - 1 ? 'disabled' : '') + '>Thế tiếp ▶</button>',
      '    </div>',
      '  </div>',
      '  <p style="font-size:0.94rem;line-height:1.5;margin-top:0">' + pz.description + '</p>',
      '  <div class="btn-row">',
      '    <button class="btn btn-amber" id="pzHintBtn">💡 Xem gợi ý &amp; mũi tên</button>',
      '  </div>',
      hintHtml,
      fbHtml,
      '</div>'
    ].join('');

    panelEl.querySelectorAll('[data-pz-idx]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        initPuzzle(Number(btn.getAttribute('data-pz-idx')));
        syncBoard();
        renderPanel();
      });
    });
    document.getElementById('pzResetBtn').addEventListener('click', function () {
      initPuzzle(pzs.puzzleIndex);
      syncBoard();
      renderPanel();
    });
    document.getElementById('pzNextBtn').addEventListener('click', function () {
      if (pzs.puzzleIndex < total - 1) {
        initPuzzle(pzs.puzzleIndex + 1);
        syncBoard();
        renderPanel();
      }
    });
    document.getElementById('pzHintBtn').addEventListener('click', function () {
      pzs.showHint = !pzs.showHint;
      syncBoard();
      renderPanel();
    });
  }

  function renderPlayPanel() {
    var p = state.play;
    var rawEval = XQ.evaluateBoard(p.board);
    // Smooth sigmoid to percentage (Red advantage)
    var redPct = Math.round(100 / (1 + Math.exp(-rawEval / 450)));

    var threatSide = p.mode === 'ai' ? p.humanSide : p.turn;
    var attacked = XQ.getAttackedPieces(p.board, threatSide).filter(function (a) { return a.piece.type !== 'K'; });
    var threatHtml = '';
    if (p.radarEnabled && attacked.length > 0 && !p.gameOver) {
      threatHtml = '<div style="margin-top:8px;font-size:0.85rem;color:#991b1b"><strong>🛡️ Cảnh báo quân bị uy hiếp:</strong><ul class="threat-list">' +
        attacked.map(function (a) {
          var vName = XQ.PIECE_INFO[a.piece.type].viet;
          var atkNames = a.attackers.map(function (at) { return XQ.PIECE_INFO[at.piece.type].viet; }).join(', ');
          return '<li><strong>' + vName + '</strong> (' + XQ.formatCoord(a.r, a.c, threatSide) + ') đang bị ' + atkNames + ' nhắm ăn!</li>';
        }).join('') + '</ul></div>';
    }

    var coachHtml = '';
    if (p.coachMessage) {
      var detailsList = (p.coachMessage.details || []).map(function (d) { return '<li>' + d + '</li>'; }).join('');
      coachHtml = '<div class="coach-panel"><h4>🎓 Huấn Luyện Viên Trực Tiếp: ' + p.coachMessage.summary + '</h4>' +
        '<ul style="margin:0;padding-left:18px;font-size:0.87rem;line-height:1.45">' + detailsList + '</ul>' +
        threatHtml + '</div>';
    } else if (threatHtml) {
      coachHtml = '<div class="coach-panel"><h4>🛡️ Rada Bảo Vệ</h4>' + threatHtml + '</div>';
    }

    var hintBoxHtml = p.hintText
      ? '<div class="feedback-banner info" style="margin-top:10px">💡 <strong>Gợi ý nước hay:</strong> ' + p.hintText + '</div>'
      : '';

    var histRows = [];
    for (var i = 0; i < p.history.length; i += 2) {
      var moveNo = Math.floor(i / 2) + 1;
      var redM = p.history[i];
      var blkM = p.history[i + 1];
      histRows.push('<span class="move-num">' + moveNo + '.</span><span>🔴 ' + redM.notation + '</span><span>' + (blkM ? '⚫ ' + blkM.notation : '...') + '</span>');
    }

    var capRedHtml = p.capturedByRed.map(function (cp) {
      return '<span class="cap-chip black">' + XQ.PIECE_INFO[cp.type].viet + '</span>';
    }).join('') || '<span>Chưa ăn quân nào</span>';
    var capBlkHtml = p.capturedByBlack.map(function (cp) {
      return '<span class="cap-chip red">' + XQ.PIECE_INFO[cp.type].viet + '</span>';
    }).join('') || '<span>Chưa ăn quân nào</span>';

    panelEl.innerHTML = [
      '<div class="card">',
      '  <div class="card-header">',
      '    <div><h2 class="card-title">Đấu Cờ Tướng Kèm Huấn Luyện Viên</h2>',
      '    <p class="subtitle">Vừa thi đấu với AI thông minh vừa nhận phân tích chiến thuật trực tiếp</p></div>',
      '    <button class="btn btn-primary" id="newGameBtn">🔄 Ván mới</button>',
      '  </div>',

      '  <div class="btn-row" style="margin-top:0;align-items:center">',
      '    <label style="font-size:0.84rem;font-weight:600">Chế độ:',
      '      <select id="playModeSel" class="pill-select" style="background:#fff;color:#24160e;border-color:#d9c3a3">',
      '        <option value="ai" ' + (p.mode === 'ai' ? 'selected' : '') + '>Đấu với Máy (AI)</option>',
      '        <option value="2p" ' + (p.mode === '2p' ? 'selected' : '') + '>2 Người (Cùng máy)</option>',
      '      </select></label>',
      p.mode === 'ai' ? (
        '<label style="font-size:0.84rem;font-weight:600">Độ khó:' +
        '<select id="aiDiffSel" class="pill-select" style="background:#fff;color:#24160e;border-color:#d9c3a3">' +
        '  <option value="easy" ' + (p.difficulty === 'easy' ? 'selected' : '') + '>Tập sự</option>' +
        '  <option value="medium" ' + (p.difficulty === 'medium' ? 'selected' : '') + '>Nghiệp dư</option>' +
        '  <option value="hard" ' + (p.difficulty === 'hard' ? 'selected' : '') + '>Cao thủ</option>' +
        '</select></label>'
      ) : '',
      p.mode === 'ai' ? '<button class="btn" id="swapSideBtn">Đổi bên (Đang cầm ' + XQ.sideName(p.humanSide) + ')</button>' : '',
      '  </div>',

      '  <div class="btn-row">',
      '    <button class="btn btn-amber" id="playHintBtn" ' + (p.gameOver || p.aiThinking ? 'disabled' : '') + '>💡 Gợi ý nước hay</button>',
      '    <button class="btn" id="undoMoveBtn" ' + (p.history.length === 0 || p.aiThinking ? 'disabled' : '') + '>↩️ Đi lại</button>',
      '    <button class="btn ' + (p.coachEnabled ? 'btn-success' : '') + '" id="toggleCoachBtn">🎓 HLV: ' + (p.coachEnabled ? 'Bật' : 'Tắt') + '</button>',
      '    <button class="btn ' + (p.radarEnabled ? 'btn-success' : '') + '" id="toggleRadarBtn">🛡️ Rada: ' + (p.radarEnabled ? 'Bật' : 'Tắt') + '</button>',
      '  </div>',

      '  <div class="eval-bar-wrap">',
      '    <div class="eval-bar-labels"><span style="color:#b91c1c">🔴 Đỏ ' + redPct + '%</span><span>Thế trận</span><span>⚫ Đen ' + (100 - redPct) + '%</span></div>',
      '    <div class="eval-bar-track"><div class="eval-bar-red" style="width:' + redPct + '%"></div></div>',
      '  </div>',

      p.gameOver ? '<div class="feedback-banner ok" style="font-size:1rem;font-weight:700">' + p.gameOver.message + '</div>' : '',
      hintBoxHtml,
      coachHtml,
      '</div>',

      '<div class="card">',
      '  <h4 style="margin:0 0 8px">📜 Biên bản &amp; Quân đã ăn</h4>',
      '  <div style="font-size:0.82rem;margin-bottom:6px"><strong>Đỏ ăn:</strong> <div class="captured-strip">' + capRedHtml + '</div></div>',
      '  <div style="font-size:0.82rem;margin-bottom:10px"><strong>Đen ăn:</strong> <div class="captured-strip">' + capBlkHtml + '</div></div>',
      '  <div class="move-history-box">' + (histRows.join('') || '<span style="grid-column:1/-1;color:#6b5241">Chưa có nước đi nào.</span>') + '</div>',
      '</div>'
    ].join('');

    document.getElementById('newGameBtn').addEventListener('click', function () {
      initNewPlayGame();
      syncBoard();
      renderPanel();
    });
    document.getElementById('playModeSel').addEventListener('change', function (e) {
      p.mode = e.target.value;
      initNewPlayGame();
      syncBoard();
      renderPanel();
    });
    var diffSel = document.getElementById('aiDiffSel');
    if (diffSel) {
      diffSel.addEventListener('change', function (e) {
        p.difficulty = e.target.value;
      });
    }
    var swapBtn = document.getElementById('swapSideBtn');
    if (swapBtn) {
      swapBtn.addEventListener('click', function () {
        p.humanSide = XQ.oppositeSide(p.humanSide);
        state.flipped = (p.humanSide === 'b');
        boardView.setFlipped(state.flipped);
        initNewPlayGame();
        syncBoard();
        renderPanel();
      });
    }
    document.getElementById('playHintBtn').addEventListener('click', function () {
      var hint = XQ.getCoachHint(p.board, p.turn);
      if (hint) {
        p.hintOverlay = { from: hint.move.from, to: hint.move.to, color: '#2563eb', label: hint.notation };
        p.hintText = '<strong>' + hint.notation + ' (' + hint.text + ')</strong> — ' + hint.explanation;
        syncBoard();
        renderPanel();
      }
    });
    document.getElementById('undoMoveBtn').addEventListener('click', function () {
      if (p.history.length === 0) return;
      var steps = (p.mode === 'ai' && p.turn === p.humanSide && p.history.length >= 2) ? 2 : 1;
      for (var s = 0; s < steps; s++) {
        var lastEntry = p.history.pop();
        if (!lastEntry) break;
        p.board = lastEntry.boardBefore;
        p.turn = lastEntry.side;
        var cap = lastEntry.move.captured;
        if (cap) {
          if (lastEntry.side === 'r') p.capturedByRed.pop();
          else p.capturedByBlack.pop();
        }
        p.recentHashes.pop();
      }
      p.lastMove = p.history.length > 0 ? p.history[p.history.length - 1].move : null;
      p.selected = null;
      p.legalMoves = [];
      p.gameOver = null;
      p.hintOverlay = null;
      p.hintText = null;
      syncBoard();
      renderPanel();
    });
    document.getElementById('toggleCoachBtn').addEventListener('click', function () {
      p.coachEnabled = !p.coachEnabled;
      renderPanel();
    });
    document.getElementById('toggleRadarBtn').addEventListener('click', function () {
      p.radarEnabled = !p.radarEnabled;
      syncBoard();
      renderPanel();
    });
  }

  function renderLanPanel() {
    var lan = state.lan;

    if (!lan.isHttp) {
      panelEl.innerHTML = [
        '<div class="card">',
        '  <div class="card-header"><div><h2 class="card-title">🌐 Chơi Cờ Tướng 2 Máy Qua Mạng LAN</h2>',
        '  <p class="subtitle">Bạn đang mở trực tiếp từ tệp tin (<code>file://</code>)</p></div></div>',
        '  <div class="theory-block">',
        '    <h4>🚀 Cách mở server LAN cực nhanh (không cần cài thêm gì)</h4>',
        '    <ul>',
        '      <li><strong>Cách 1 (Khuyên dùng trên Windows):</strong> Mở thư mục game và bấm đúp vào tệp <code>start-lan.bat</code>.</li>',
        '      <li><strong>Cách 2 (Dòng lệnh):</strong> Mở Terminal / PowerShell trong thư mục game và chạy: <code>node server.js</code></li>',
        '      <li>Sau đó, trên <strong>Máy 1</strong> mở <code>http://localhost:3000</code>, trên <strong>Máy 2</strong> (chung Wi-Fi/LAN) mở địa chỉ IP LAN hiện ra trên màn hình đen (ví dụ: <code>http://192.168.1.x:3000</code>).</li>',
        '    </ul>',
        '  </div>',
        '</div>'
      ].join('');
      return;
    }

    var wsBadge = lan.wsStatus === 'connected'
      ? '<span class="badge badge-done">🟢 Đã kết nối Server</span>'
      : (lan.wsStatus === 'connecting' ? '<span class="badge badge-medium">🟡 Đang kết nối...</span>' : '<span class="badge badge-hard">🔴 Đang thử kết nối lại...</span>');

    var errHtml = lan.errorMsg
      ? '<div class="feedback-banner err">' + escapeHtml(lan.errorMsg) + '</div>'
      : '';

    var lanUrls = (lan.serverInfo && lan.serverInfo.lanUrls) || [];
    var primaryUrl = lanUrls.length > 0 ? lanUrls[0].url : (location.origin);

    // ===== VIEW 1: IN A ROOM =====
    if (lan.room && lan.yourSide) {
      var room = lan.room;
      var inviteUrl = primaryUrl + '/?room=' + encodeURIComponent(room.code);
      var pRed = room.players.r;
      var pBlk = room.players.b;

      var pendingHtml = '';
      if (room.pendingUndoFrom && room.pendingUndoFrom !== lan.yourSide) {
        pendingHtml += '<div class="feedback-banner info">↩️ <strong>Đối thủ xin đi lại 1 nước.</strong> Bạn có đồng ý không?' +
          '<div class="btn-row"><button class="btn btn-success" id="lanAcceptUndo">✅ Đồng ý</button>' +
          '<button class="btn btn-primary" id="lanDeclineUndo">❌ Từ chối</button></div></div>';
      } else if (room.pendingUndoFrom === lan.yourSide) {
        pendingHtml += '<div class="feedback-banner info">⏳ Đang chờ đối thủ trả lời yêu cầu xin đi lại...</div>';
      }

      if (room.pendingDrawFrom && room.pendingDrawFrom !== lan.yourSide) {
        pendingHtml += '<div class="feedback-banner info">🤝 <strong>Đối thủ đề nghị Hòa ván cờ.</strong>' +
          '<div class="btn-row"><button class="btn btn-success" id="lanAcceptDraw">✅ Đồng ý Hòa</button>' +
          '<button class="btn btn-primary" id="lanDeclineDraw">❌ Đánh tiếp</button></div></div>';
      } else if (room.pendingDrawFrom === lan.yourSide) {
        pendingHtml += '<div class="feedback-banner info">⏳ Đã gửi lời mời Hòa, đang chờ đối thủ...</div>';
      }

      if (room.pendingRematchFrom && room.pendingRematchFrom.side !== lan.yourSide) {
        pendingHtml += '<div class="feedback-banner info">🔄 <strong>Đối thủ mời đấu ván mới' + (room.pendingRematchFrom.swap ? ' (đổi bên Đỏ/Đen)' : '') + '!</strong>' +
          '<div class="btn-row"><button class="btn btn-success" id="lanAcceptRematch">✅ Chơi ván mới</button>' +
          '<button class="btn" id="lanDeclineRematch">Để sau</button></div></div>';
      } else if (room.pendingRematchFrom && room.pendingRematchFrom.side === lan.yourSide) {
        pendingHtml += '<div class="feedback-banner info">⏳ Đang chờ đối thủ đồng ý đấu lại...</div>';
      }

      var histRows = [];
      for (var i = 0; i < room.history.length; i += 2) {
        var no = Math.floor(i / 2) + 1;
        var rm = room.history[i];
        var bm = room.history[i + 1];
        histRows.push('<span class="move-num">' + no + '.</span><span>🔴 ' + escapeHtml(rm.notation) + '</span><span>' + (bm ? '⚫ ' + escapeHtml(bm.notation) : '...') + '</span>');
      }

      var chatHtml = (room.chat || []).map(function (c) {
        if (c.system) {
          return '<div class="lan-chat-sys">• ' + escapeHtml(c.text) + '</div>';
        }
        var dot = c.side === 'r' ? '🔴' : '⚫';
        return '<div>' + dot + ' <strong>' + escapeHtml(c.name) + ':</strong> ' + escapeHtml(c.text) + '</div>';
      }).join('') || '<div class="lan-chat-sys">Chưa có tin nhắn nào.</div>';

      var coachHtml = '';
      if (lan.coachEnabled && lan.coachMessage) {
        coachHtml = '<div class="coach-panel"><h4>🎓 Góc Học Tập: ' + escapeHtml(lan.coachMessage.summary) + '</h4>' +
          '<ul style="margin:0;padding-left:18px;font-size:0.86rem">' +
          (lan.coachMessage.details || []).map(function (d) { return '<li>' + escapeHtml(d) + '</li>'; }).join('') +
          '</ul></div>';
      }

      panelEl.innerHTML = [
        '<div class="card">',
        '  <div class="card-header">',
        '    <div><h2 class="card-title">Phòng #' + escapeHtml(room.code) + ' ' + wsBadge + '</h2>',
        '    <p class="subtitle">Bạn đang cầm quân <strong>' + XQ.sideName(lan.yourSide) + '</strong></p></div>',
        '    <button class="btn" id="lanLeaveBtn">🚪 Rời phòng</button>',
        '  </div>',

        (!pRed || !pBlk) ? (
          '<div class="lan-invite-box">' +
          '  <strong>📲 Mời máy thứ 2 vào phòng (cùng Wi-Fi / LAN):</strong>' +
          '  <div class="lan-url-row">' +
          '    <span class="lan-url-code" id="lanInviteText">' + escapeHtml(inviteUrl) + '</span>' +
          '    <button class="btn btn-primary" id="lanCopyInviteBtn">📋 Sao chép link</button>' +
          '  </div>' +
          '  <div style="font-size:0.82rem;margin-top:6px;color:#1e3a8a">Hoặc bảo máy kia mở <code>' + escapeHtml(primaryUrl) + '</code> → tab <strong>Chơi 2 Máy (LAN)</strong> → nhập mã <strong>' + escapeHtml(room.code) + '</strong>.</div>' +
          (lan.copyNotice ? '<div style="font-size:0.82rem;color:#15803d;font-weight:700;margin-top:4px">' + escapeHtml(lan.copyNotice) + '</div>' : '') +
          '</div>'
        ) : '',

        '  <div class="lan-player-cards">',
        '    <div class="lan-player-card ' + (!room.gameOver && room.turn === 'r' ? 'active-turn' : '') + '">',
        '      <div style="font-weight:700;color:#b91c1c">🔴 ĐỎ (Đi trước) ' + (lan.yourSide === 'r' ? '· BẠN' : '') + '</div>',
        '      <div style="font-size:0.9rem;margin-top:3px">' + (pRed ? escapeHtml(pRed.name) + (pRed.connected ? ' 🟢' : ' 🟡 (mất kết nối)') : '<em>Đang chờ người chơi...</em>') + '</div>',
        '    </div>',
        '    <div class="lan-player-card ' + (!room.gameOver && room.turn === 'b' ? 'active-turn' : '') + '">',
        '      <div style="font-weight:700;color:#1c1917">⚫ ĐEN (Đi sau) ' + (lan.yourSide === 'b' ? '· BẠN' : '') + '</div>',
        '      <div style="font-size:0.9rem;margin-top:3px">' + (pBlk ? escapeHtml(pBlk.name) + (pBlk.connected ? ' 🟢' : ' 🟡 (mất kết nối)') : '<em>Đang chờ người chơi...</em>') + '</div>',
        '    </div>',
        '  </div>',

        room.gameOver ? '<div class="feedback-banner ok" style="font-size:1rem;font-weight:700">' + escapeHtml(room.gameOver.message) + '</div>' : '',
        pendingHtml,
        errHtml,

        '  <div class="btn-row">',
        !room.gameOver ? (
          '<button class="btn" id="lanUndoBtn" ' + (room.history.length === 0 || !!room.pendingUndoFrom ? 'disabled' : '') + '>↩️ Xin đi lại</button>' +
          '<button class="btn" id="lanDrawBtn" ' + (!!room.pendingDrawFrom ? 'disabled' : '') + '>🤝 Cầu hòa</button>' +
          '<button class="btn btn-primary" id="lanResignBtn">🏳️ Xin thua</button>'
        ) : (
          '<button class="btn btn-success" id="lanRematchSwapBtn">🔄 Đấu lại (Đổi bên Đỏ/Đen)</button>' +
          '<button class="btn" id="lanRematchKeepBtn">🔄 Đấu lại (Giữ nguyên bên)</button>'
        ),
        '    <button class="btn ' + (lan.radarEnabled ? 'btn-success' : '') + '" id="lanRadarBtn">🛡️ Rada: ' + (lan.radarEnabled ? 'Bật' : 'Tắt') + '</button>',
        '    <button class="btn ' + (lan.coachEnabled ? 'btn-success' : '') + '" id="lanCoachBtn">🎓 HLV: ' + (lan.coachEnabled ? 'Bật' : 'Tắt') + '</button>',
        '  </div>',
        coachHtml,
        '</div>',

        '<div class="lan-grid">',
        '  <div class="card" style="padding:14px">',
        '    <h4 style="margin:0 0 8px">💬 Trò chuyện nhanh</h4>',
        '    <div class="lan-chat-box" id="lanChatScroll">' + chatHtml + '</div>',
        '    <div style="display:flex;gap:6px">',
        '      <input id="lanChatInput" class="lan-input" placeholder="Nhắn tin cho đối thủ..." maxlength="140" />',
        '      <button class="btn btn-primary" id="lanChatSendBtn">Gửi</button>',
        '    </div>',
        '    <div class="btn-row" style="margin-top:6px">',
        '      <button class="btn" style="padding:4px 8px;font-size:0.78rem" data-quick-chat="Nước hay quá!">👏 Nước hay!</button>',
        '      <button class="btn" style="padding:4px 8px;font-size:0.78rem" data-quick-chat="Khoan, mình đang nghĩ chút...">🤔 Đang nghĩ</button>',
        '      <button class="btn" style="padding:4px 8px;font-size:0.78rem" data-quick-chat="Chiếu tướng! Cẩn thận nhé!">⚡ Chiếu!</button>',
        '    </div>',
        '  </div>',

        '  <div class="card" style="padding:14px">',
        '    <h4 style="margin:0 0 8px">📜 Biên bản trận đấu</h4>',
        '    <div class="move-history-box" style="max-height:200px">' + (histRows.join('') || '<span style="grid-column:1/-1;color:#6b5241">Chưa có nước đi nào.</span>') + '</div>',
        '  </div>',
        '</div>'
      ].join('');

      var chatScroll = document.getElementById('lanChatScroll');
      if (chatScroll) chatScroll.scrollTop = chatScroll.scrollHeight;

      document.getElementById('lanLeaveBtn').addEventListener('click', function () {
        sendLanMsg({ type: 'leave_room' });
      });

      var copyBtn = document.getElementById('lanCopyInviteBtn');
      if (copyBtn) {
        copyBtn.addEventListener('click', function () {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(inviteUrl).then(function () {
              lan.copyNotice = '✅ Đã sao chép link mời! Gửi cho máy kia mở trên trình duyệt là vào thẳng phòng.';
              renderPanel();
            }).catch(function () {});
          }
        });
      }

      var bindClick = function (id, fn) {
        var el = document.getElementById(id);
        if (el) el.addEventListener('click', fn);
      };
      bindClick('lanUndoBtn', function () { sendLanMsg({ type: 'request_undo' }); });
      bindClick('lanAcceptUndo', function () { sendLanMsg({ type: 'respond_undo', accept: true }); });
      bindClick('lanDeclineUndo', function () { sendLanMsg({ type: 'respond_undo', accept: false }); });
      bindClick('lanDrawBtn', function () { sendLanMsg({ type: 'offer_draw' }); });
      bindClick('lanAcceptDraw', function () { sendLanMsg({ type: 'respond_draw', accept: true }); });
      bindClick('lanDeclineDraw', function () { sendLanMsg({ type: 'respond_draw', accept: false }); });
      bindClick('lanResignBtn', function () { sendLanMsg({ type: 'resign' }); });
      bindClick('lanRematchSwapBtn', function () { sendLanMsg({ type: 'request_rematch', swap: true }); });
      bindClick('lanRematchKeepBtn', function () { sendLanMsg({ type: 'request_rematch', swap: false }); });
      bindClick('lanAcceptRematch', function () { sendLanMsg({ type: 'respond_rematch', accept: true }); });
      bindClick('lanDeclineRematch', function () { sendLanMsg({ type: 'respond_rematch', accept: false }); });
      bindClick('lanRadarBtn', function () { lan.radarEnabled = !lan.radarEnabled; syncBoard(); renderPanel(); });
      bindClick('lanCoachBtn', function () { lan.coachEnabled = !lan.coachEnabled; renderPanel(); });

      var chatInput = document.getElementById('lanChatInput');
      var sendChat = function () {
        if (!chatInput) return;
        var val = chatInput.value.trim();
        if (!val) return;
        sendLanMsg({ type: 'chat', text: val });
        chatInput.value = '';
      };
      bindClick('lanChatSendBtn', sendChat);
      if (chatInput) {
        chatInput.addEventListener('keydown', function (e) {
          if (e.key === 'Enter') sendChat();
        });
      }
      panelEl.querySelectorAll('[data-quick-chat]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          sendLanMsg({ type: 'chat', text: btn.getAttribute('data-quick-chat') });
        });
      });
      return;
    }

    // ===== VIEW 2: LAN LOBBY (CREATE / JOIN ROOM) =====
    var lobbyHtml = (lan.lobbyRooms || []).map(function (r) {
      var btnHtml = r.status === 'waiting'
        ? '<button class="btn btn-success" data-join-code="' + escapeHtml(r.code) + '">Vào chơi (cầm ' + escapeHtml(r.waitingSide || 'Đen') + ')</button>'
        : '<span class="badge badge-medium">Đang đấu (' + r.moveCount + ' nước)</span>';
      return '<div class="lan-room-row">' +
        '<div><strong>Phòng #' + escapeHtml(r.code) + '</strong> — Chủ phòng: ' + escapeHtml(r.hostName) + '</div>' +
        btnHtml +
        '</div>';
    }).join('') || '<div style="font-size:0.86rem;color:#6b5241;margin-top:6px">Chưa có phòng nào đang mở trên mạng LAN. Hãy tạo phòng mới ở bên trái!</div>';

    var lanUrlListHtml = lanUrls.length > 0
      ? lanUrls.map(function (u) { return '<span class="lan-url-code">' + escapeHtml(u.url) + '</span>'; }).join(' ')
      : '<span class="lan-url-code">' + escapeHtml(location.origin) + '</span>';

    panelEl.innerHTML = [
      '<div class="card">',
      '  <div class="card-header">',
      '    <div><h2 class="card-title">🌐 Chơi 2 Máy Qua Mạng LAN / Wi-Fi</h2>',
      '    <p class="subtitle">Hai máy tính hoặc điện thoại chung Wi-Fi có thể tạo phòng và đấu trực tiếp theo thời gian thực</p></div>',
      '    ' + wsBadge,
      '  </div>',

      '  <div class="lan-invite-box">',
      '    <strong>📡 Địa chỉ để máy thứ 2 truy cập (trên cùng mạng Wi-Fi / LAN):</strong>',
      '    <div class="lan-url-row">' + lanUrlListHtml + '</div>',
      '    <div style="font-size:0.8rem;color:#1e3a8a;margin-top:5px">Nếu máy thứ 2 không truy cập được, hãy kiểm tra cả 2 máy đang dùng chung Wi-Fi và cho phép Node.js qua Windows Firewall (Private Network).</div>',
      '  </div>',

      errHtml,

      '  <div style="margin-top:12px">',
      '    <label style="font-size:0.86rem;font-weight:700">Tên hiển thị của bạn:</label>',
      '    <input id="lanNameInput" class="lan-input" style="max-width:300px;margin-top:4px" placeholder="Ví dụ: Anh Long / Máy 1" value="' + escapeHtml(lan.playerName) + '" maxlength="24" />',
      '  </div>',

      '  <div class="lan-grid">',
      '    <div class="lan-box">',
      '      <h4>🏠 Tạo phòng mới (Máy 1)</h4>',
      '      <label style="font-size:0.84rem;display:block;margin-bottom:8px">Chọn phe của bạn:',
      '        <select id="lanSidePref" class="lan-input" style="margin-top:4px">',
      '          <option value="r" ' + (lan.sidePref === 'r' ? 'selected' : '') + '>🔴 Cầm Đỏ (Đi trước)</option>',
      '          <option value="b" ' + (lan.sidePref === 'b' ? 'selected' : '') + '>⚫ Cầm Đen (Đi sau)</option>',
      '          <option value="random" ' + (lan.sidePref === 'random' ? 'selected' : '') + '>🎲 Ngẫu nhiên</option>',
      '        </select></label>',
      '      <button class="btn btn-primary" style="width:100%" id="lanCreateBtn" ' + (lan.wsStatus !== 'connected' ? 'disabled' : '') + '>➕ Tạo phòng &amp; Lấy mã</button>',
      '    </div>',

      '    <div class="lan-box">',
      '      <h4>🔑 Vào phòng bằng mã (Máy 2)</h4>',
      '      <label style="font-size:0.84rem;display:block;margin-bottom:8px">Nhập mã phòng 4 chữ số:',
      '        <input id="lanCodeInput" class="lan-input" style="margin-top:4px" placeholder="Ví dụ: 4829" value="' + escapeHtml(lan.joinCodeInput) + '" maxlength="8" /></label>',
      '      <button class="btn btn-success" style="width:100%" id="lanJoinBtn" ' + (lan.wsStatus !== 'connected' ? 'disabled' : '') + '>🚀 Vào phòng ngay</button>',
      '    </div>',
      '  </div>',
      '</div>',

      '<div class="card">',
      '  <div class="card-header">',
      '    <h3 class="card-title" style="margin:0">📋 Danh sách phòng đang mở trên mạng LAN</h3>',
      '    <button class="btn" id="lanRefreshLobbyBtn">🔄 Làm mới</button>',
      '  </div>',
      lobbyHtml,
      '</div>'
    ].join('');

    var nameInput = document.getElementById('lanNameInput');
    var saveName = function () {
      lan.playerName = nameInput.value.trim();
      try { localStorage.setItem(LAN_NAME_KEY, lan.playerName); } catch (e) {}
    };
    nameInput.addEventListener('input', saveName);

    var sideSel = document.getElementById('lanSidePref');
    sideSel.addEventListener('change', function () { lan.sidePref = sideSel.value; });

    var codeInput = document.getElementById('lanCodeInput');
    codeInput.addEventListener('input', function () { lan.joinCodeInput = codeInput.value; });

    document.getElementById('lanCreateBtn').addEventListener('click', function () {
      saveName();
      sendLanMsg({
        type: 'create_room',
        name: lan.playerName || 'Máy 1 (Chủ phòng)',
        sidePref: lan.sidePref
      });
    });

    var joinByInput = function () {
      saveName();
      var code = codeInput.value.trim();
      if (!code) {
        lan.errorMsg = 'Vui lòng nhập mã phòng!';
        renderPanel();
        return;
      }
      sendLanMsg({
        type: 'join_room',
        code: code,
        name: lan.playerName || 'Máy 2'
      });
    };

    document.getElementById('lanJoinBtn').addEventListener('click', joinByInput);
    codeInput.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') joinByInput();
    });

    document.getElementById('lanRefreshLobbyBtn').addEventListener('click', function () {
      sendLanMsg({ type: 'get_lobby' });
      fetchServerInfo();
    });

    panelEl.querySelectorAll('[data-join-code]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        saveName();
        sendLanMsg({
          type: 'join_room',
          code: btn.getAttribute('data-join-code'),
          name: lan.playerName || 'Máy 2'
        });
      });
    });
  }

  function renderSandboxPanel() {
    var sb = state.sandbox;
    var exp = sb.lastExplanation;
    var expHtml = exp
      ? '<div class="feedback-banner ' + (exp.legal ? 'ok' : 'err') + '"><strong>' + exp.title + '</strong><br/>' + exp.explanation + '</div>'
      : '';

    var piecesOrder = ['K', 'A', 'E', 'R', 'H', 'C', 'P'];
    var refCards = piecesOrder.map(function (t) {
      var info = XQ.PIECE_INFO[t];
      return '<div class="ref-card">' +
        '<div class="ref-card-head"><strong>' + info.viet + ' (' + info.code + ') — ' + (info.points ? info.points + 'đ' : 'Vô giá') + '</strong>' +
        '<span class="ref-hanzi">' + info.hanzi.r + ' / ' + info.hanzi.b + '</span></div>' +
        '<div class="ref-desc">' + info.role + '</div></div>';
    }).join('');

    panelEl.innerHTML = [
      '<div class="card">',
      '  <div class="card-header">',
      '    <div><h2 class="card-title">Phòng Thử Luật Tương Tác</h2>',
      '    <p class="subtitle">Bấm chọn bất kỳ quân cờ nào rồi bấm vào ô bất kỳ (kể cả ô sai luật) để xem giải thích trực quan</p></div>',
      '  </div>',
      '  <div class="btn-row" style="margin-top:0">',
      '    <button class="btn ' + (sb.preset === 'demo' ? 'btn-primary' : '') + '" data-preset="demo">🧪 Thế đủ các trường hợp cản</button>',
      '    <button class="btn ' + (sb.preset === 'standard' ? 'btn-primary' : '') + '" data-preset="standard">♟️ Bàn cờ tiêu chuẩn</button>',
      '    <button class="btn ' + (sb.preset === 'facing' ? 'btn-primary' : '') + '" data-preset="facing">👀 Thử luật Lộ Mặt Tướng</button>',
      '  </div>',
      expHtml,
      '</div>',

      '<div class="card">',
      '  <h3 class="card-title" style="margin-bottom:10px">📘 Bảng Tra Cứu Nhanh 7 Quân Cờ &amp; Ký Hiệu</h3>',
      '  <div class="ref-grid">' + refCards + '</div>',
      '  <div class="theory-block" style="margin-top:12px;margin-bottom:0">',
      '    <h4>📝 Quy ước đọc biên bản chuẩn Việt Nam</h4>',
      '    <ul>',
      '      <li><strong>Mã chữ quân:</strong> <code>Tg</code> Tướng · <code>S</code> Sĩ · <code>T</code> Tượng · <code>X</code> Xe · <code>P</code> Pháo · <code>M</code> Mã · <code>B</code> Binh (Tốt).</li>',
      '      <li><strong>Hướng đi:</strong> <code>.</code> Tấn (tiến) · <code>/</code> Thoái (lùi) · <code>-</code> Bình (ngang).</li>',
      '      <li><strong>Thứ tự đếm:</strong> <code>[Tên quân][Lộ đứng][Hướng][Lộ đích hoặc số bước]</code>. Với Xe/Pháo/Tốt/Tướng đi thẳng: số cuối là <em>số ô tiến/lùi</em>. Với Mã/Sĩ/Tượng hoặc đi ngang: số cuối là <em>lộ đích đến</em>.</li>',
      '    </ul>',
      '  </div>',
      '</div>'
    ].join('');

    panelEl.querySelectorAll('[data-preset]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        initSandbox(btn.getAttribute('data-preset'));
        syncBoard();
        renderPanel();
      });
    });
  }

  // ==================== BOOTSTRAP & NAVIGATION ====================
  function switchTab(tabName) {
    stopAutoPlay();
    state.tab = tabName;
    document.querySelectorAll('.nav-tab').forEach(function (btn) {
      btn.classList.toggle('active', btn.getAttribute('data-tab') === tabName);
    });
    if (tabName === 'lan') {
      connectLanWs();
      fetchServerInfo();
    }
    syncBoard();
    renderPanel();
  }

  document.querySelectorAll('.nav-tab').forEach(function (btn) {
    btn.addEventListener('click', function () {
      switchTab(btn.getAttribute('data-tab'));
    });
  });

  document.getElementById('labelModeSelect').addEventListener('change', function (e) {
    state.labelMode = e.target.value;
    boardView.setLabelMode(state.labelMode);
  });

  document.getElementById('flipBoardBtn').addEventListener('click', function () {
    state.flipped = !state.flipped;
    boardView.setFlipped(state.flipped);
  });

  document.getElementById('soundToggleBtn').addEventListener('click', function (e) {
    state.muted = !state.muted;
    XQ.SoundFX.muted = state.muted;
    e.currentTarget.textContent = state.muted ? '🔇 Tắt' : '🔊 Âm';
  });

  // Initialize all modes and mount board
  boardView = new XQ.XiangqiBoard('#boardMount', {
    flipped: state.flipped,
    labelMode: state.labelMode,
    onSquareClick: handleBoardClick
  });

  initAcademyLesson(0);
  initOpening(0);
  initPuzzle(0);
  initNewPlayGame();
  initSandbox('demo');

  var urlRoom = null;
  try {
    urlRoom = new URLSearchParams(location.search).get('room');
  } catch (e) {}

  if (urlRoom && state.lan.isHttp) {
    state.lan.pendingAutoJoinCode = urlRoom.trim();
    state.lan.joinCodeInput = urlRoom.trim();
    switchTab('lan');
  } else {
    var savedLan = loadLanSession();
    if (savedLan && savedLan.code && savedLan.token && state.lan.isHttp) {
      switchTab('lan');
    } else {
      switchTab('academy');
    }
  }
})();
