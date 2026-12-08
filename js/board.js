(function (root) {
  'use strict';

  var XQ = root.XQ = root.XQ || {};
  var SVG_NS = 'http://www.w3.org/2000/svg';

  function el(tag, attrs, text) {
    var node = document.createElementNS(SVG_NS, tag);
    if (attrs) {
      for (var k in attrs) {
        if (Object.prototype.hasOwnProperty.call(attrs, k) && attrs[k] !== undefined && attrs[k] !== null) {
          node.setAttribute(k, String(attrs[k]));
        }
      }
    }
    if (text !== undefined && text !== null) {
      node.textContent = text;
    }
    return node;
  }

  function XiangqiBoard(container, options) {
    this.container = typeof container === 'string' ? document.querySelector(container) : container;
    this.options = options || {};
    this.flipped = !!this.options.flipped;
    this.labelMode = this.options.labelMode || 'both'; // 'both' | 'hanzi' | 'viet'
    this.onSquareClick = this.options.onSquareClick || function () {};
    this.board = XQ.createInitialBoard();
    this.selected = null;
    this.legalMoves = [];
    this.lastMove = null;
    this.checkSide = null;
    this.overlays = { arrows: [], markers: [], zones: [] };
    this._initSvg();
  }

  XiangqiBoard.prototype._coord = function (r, c) {
    var col = this.flipped ? (8 - c) : c;
    var row = this.flipped ? (9 - r) : r;
    return {
      x: 46 + col * 56,
      y: 48 + row * 56
    };
  };

  XiangqiBoard.prototype._initSvg = function () {
    this.container.innerHTML = '';
    var svg = el('svg', {
      viewBox: '0 0 540 600',
      class: 'xq-board-svg',
      role: 'img',
      'aria-label': 'Bàn cờ tướng'
    });

    // Defs: gradients, shadow, arrow markers
    var defs = el('defs');

    var woodGrad = el('linearGradient', { id: 'xq-wood-grad', x1: '0%', y1: '0%', x2: '100%', y2: '100%' });
    woodGrad.appendChild(el('stop', { offset: '0%', 'stop-color': '#f2d29b' }));
    woodGrad.appendChild(el('stop', { offset: '50%', 'stop-color': '#e6b873' }));
    woodGrad.appendChild(el('stop', { offset: '100%', 'stop-color': '#d79e52' }));
    defs.appendChild(woodGrad);

    var redDisc = el('radialGradient', { id: 'xq-piece-red', cx: '35%', cy: '30%', r: '70%' });
    redDisc.appendChild(el('stop', { offset: '0%', 'stop-color': '#fffdf7' }));
    redDisc.appendChild(el('stop', { offset: '70%', 'stop-color': '#f7e6c9' }));
    redDisc.appendChild(el('stop', { offset: '100%', 'stop-color': '#dfc092' }));
    defs.appendChild(redDisc);

    var blackDisc = el('radialGradient', { id: 'xq-piece-black', cx: '35%', cy: '30%', r: '70%' });
    blackDisc.appendChild(el('stop', { offset: '0%', 'stop-color': '#3e3530' }));
    blackDisc.appendChild(el('stop', { offset: '70%', 'stop-color': '#231c18' }));
    blackDisc.appendChild(el('stop', { offset: '100%', 'stop-color': '#120e0b' }));
    defs.appendChild(blackDisc);

    var shadow = el('filter', { id: 'xq-piece-shadow', x: '-20%', y: '-20%', width: '140%', height: '150%' });
    shadow.appendChild(el('feDropShadow', { dx: '0', dy: '2.5', stdDeviation: '2.2', 'flood-color': '#2c1808', 'flood-opacity': '0.45' }));
    defs.appendChild(shadow);

    var arrowColors = {
      green: '#16a34a',
      blue: '#2563eb',
      amber: '#d97706',
      red: '#dc2626'
    };
    for (var cname in arrowColors) {
      if (Object.prototype.hasOwnProperty.call(arrowColors, cname)) {
        var marker = el('marker', {
          id: 'xq-arrow-' + cname,
          markerWidth: '8',
          markerHeight: '8',
          refX: '6',
          refY: '4',
          orient: 'auto'
        });
        marker.appendChild(el('path', { d: 'M 0 1 L 7 4 L 0 7 z', fill: arrowColors[cname] }));
        defs.appendChild(marker);
      }
    }

    svg.appendChild(defs);

    this.gBg = el('g', { class: 'xq-layer-bg' });
    this.gZones = el('g', { class: 'xq-layer-zones' });
    this.gGrid = el('g', { class: 'xq-layer-grid' });
    this.gHighlights = el('g', { class: 'xq-layer-highlights' });
    this.gPieces = el('g', { class: 'xq-layer-pieces' });
    this.gOverlays = el('g', { class: 'xq-layer-overlays' });
    this.gHits = el('g', { class: 'xq-layer-hits' });

    svg.appendChild(this.gBg);
    svg.appendChild(this.gZones);
    svg.appendChild(this.gGrid);
    svg.appendChild(this.gHighlights);
    svg.appendChild(this.gPieces);
    svg.appendChild(this.gOverlays);
    svg.appendChild(this.gHits);

    this.svg = svg;
    this.container.appendChild(svg);
    this._drawStaticBoard();
  };

  XiangqiBoard.prototype._drawCornerMark = function (r, c) {
    var pt = this._coord(r, c);
    var d = 5;
    var len = 9;
    var sides = [];
    if (c > 0) sides.push(-1);
    if (c < 8) sides.push(1);
    for (var si = 0; si < sides.length; si++) {
      var sx = sides[si];
      for (var syi = -1; syi <= 1; syi += 2) {
        var x1 = pt.x + sx * (d + len);
        var x2 = pt.x + sx * d;
        var y1 = pt.y + syi * d;
        var y2 = pt.y + syi * (d + len);
        this.gGrid.appendChild(el('path', {
          d: 'M ' + x1 + ' ' + y1 + ' L ' + x2 + ' ' + y1 + ' L ' + x2 + ' ' + y2,
          fill: 'none',
          stroke: '#5b3819',
          'stroke-width': '1.3'
        }));
      }
    }
  };

  XiangqiBoard.prototype._drawStaticBoard = function () {
    this.gBg.innerHTML = '';
    this.gGrid.innerHTML = '';
    this.gHits.innerHTML = '';

    // Outer wooden surface
    this.gBg.appendChild(el('rect', {
      x: 6, y: 6, width: 528, height: 588, rx: 14,
      fill: 'url(#xq-wood-grad)',
      stroke: '#6b3e1b',
      'stroke-width': '3'
    }));

    // Subtle wood grain lines
    for (var gy = 22; gy < 580; gy += 28) {
      this.gBg.appendChild(el('line', {
        x1: 14, y1: gy, x2: 526, y2: gy + (gy % 56 === 0 ? 4 : -3),
        stroke: '#9b642c',
        'stroke-opacity': '0.07',
        'stroke-width': '1.5'
      }));
    }

    // Outer grid double frame
    var tl = { x: 46, y: 48 };
    var br = { x: 46 + 8 * 56, y: 48 + 9 * 56 };
    this.gGrid.appendChild(el('rect', {
      x: tl.x - 6, y: tl.y - 6,
      width: (br.x - tl.x) + 12,
      height: (br.y - tl.y) + 12,
      fill: 'none',
      stroke: '#4e2d11',
      'stroke-width': '2.4'
    }));

    // 10 horizontal lines
    for (var r = 0; r < 10; r++) {
      var p1 = this._coord(r, 0);
      var p2 = this._coord(r, 8);
      this.gGrid.appendChild(el('line', {
        x1: p1.x, y1: p1.y, x2: p2.x, y2: p2.y,
        stroke: '#4e2d11',
        'stroke-width': (r === 0 || r === 9) ? '1.8' : '1.3'
      }));
    }

    // 9 vertical lines (inner split by river)
    for (var c = 0; c < 9; c++) {
      if (c === 0 || c === 8) {
        var topP = this._coord(0, c);
        var botP = this._coord(9, c);
        this.gGrid.appendChild(el('line', {
          x1: topP.x, y1: topP.y, x2: botP.x, y2: botP.y,
          stroke: '#4e2d11', 'stroke-width': '1.8'
        }));
      } else {
        var t1 = this._coord(0, c);
        var b1 = this._coord(4, c);
        var t2 = this._coord(5, c);
        var b2 = this._coord(9, c);
        this.gGrid.appendChild(el('line', {
          x1: t1.x, y1: t1.y, x2: b1.x, y2: b1.y,
          stroke: '#4e2d11', 'stroke-width': '1.3'
        }));
        this.gGrid.appendChild(el('line', {
          x1: t2.x, y1: t2.y, x2: b2.x, y2: b2.y,
          stroke: '#4e2d11', 'stroke-width': '1.3'
        }));
      }
    }

    // Palace diagonals
    var diagPairs = [
      [[0, 3], [2, 5]], [[0, 5], [2, 3]],
      [[7, 3], [9, 5]], [[7, 5], [9, 3]]
    ];
    for (var di = 0; di < diagPairs.length; di++) {
      var dp1 = this._coord(diagPairs[di][0][0], diagPairs[di][0][1]);
      var dp2 = this._coord(diagPairs[di][1][0], diagPairs[di][1][1]);
      this.gGrid.appendChild(el('line', {
        x1: dp1.x, y1: dp1.y, x2: dp2.x, y2: dp2.y,
        stroke: '#5b3819', 'stroke-width': '1.3'
      }));
    }

    // Corner marks for Cannons & Pawns
    var marks = [
      [2, 1], [2, 7], [7, 1], [7, 7],
      [3, 0], [3, 2], [3, 4], [3, 6], [3, 8],
      [6, 0], [6, 2], [6, 4], [6, 6], [6, 8]
    ];
    for (var mi = 0; mi < marks.length; mi++) {
      this._drawCornerMark(marks[mi][0], marks[mi][1]);
    }

    // River labels
    var riverY = (this._coord(4, 0).y + this._coord(5, 0).y) / 2;
    this.gGrid.appendChild(el('text', {
      x: 158, y: riverY + 6,
      'text-anchor': 'middle',
      class: 'xq-river-hanzi'
    }, '楚 河'));
    this.gGrid.appendChild(el('text', {
      x: 382, y: riverY + 6,
      'text-anchor': 'middle',
      class: 'xq-river-hanzi'
    }, '漢 界'));
    this.gGrid.appendChild(el('text', {
      x: 270, y: riverY + 4,
      'text-anchor': 'middle',
      class: 'xq-river-viet'
    }, 'SỞ HÀ · HÁN GIỚI'));

    // File numbers (top & bottom)
    for (var fc = 0; fc < 9; fc++) {
      var ptTop = this._coord(this.flipped ? 9 : 0, fc);
      var ptBot = this._coord(this.flipped ? 0 : 9, fc);
      var topNum = this.flipped ? XQ.getFileNumber(fc, 'r') : XQ.getFileNumber(fc, 'b');
      var botNum = this.flipped ? XQ.getFileNumber(fc, 'b') : XQ.getFileNumber(fc, 'r');

      this.gGrid.appendChild(el('text', {
        x: ptTop.x, y: 27,
        'text-anchor': 'middle',
        class: 'xq-file-label'
      }, String(topNum)));

      this.gGrid.appendChild(el('text', {
        x: ptBot.x, y: 583,
        'text-anchor': 'middle',
        class: 'xq-file-label xq-file-label-red'
      }, String(botNum)));
    }

    // Invisible hit targets on every intersection
    var self = this;
    for (var hr = 0; hr < 10; hr++) {
      for (var hc = 0; hc < 9; hc++) {
        (function (rr, cc) {
          var hp = self._coord(rr, cc);
          var hit = el('circle', {
            cx: hp.x, cy: hp.y, r: 26,
            fill: 'transparent',
            class: 'xq-hit-target',
            'data-r': rr,
            'data-c': cc
          });
          hit.addEventListener('click', function () {
            self.onSquareClick(rr, cc);
          });
          self.gHits.appendChild(hit);
        })(hr, hc);
      }
    }
  };

  XiangqiBoard.prototype.setFlipped = function (flipped) {
    this.flipped = !!flipped;
    this._drawStaticBoard();
    this.render();
  };

  XiangqiBoard.prototype.setLabelMode = function (mode) {
    this.labelMode = mode;
    this.render();
  };

  XiangqiBoard.prototype.setState = function (state) {
    if (state.board !== undefined) this.board = state.board;
    if (state.selected !== undefined) this.selected = state.selected;
    if (state.legalMoves !== undefined) this.legalMoves = state.legalMoves;
    if (state.lastMove !== undefined) this.lastMove = state.lastMove;
    if (state.checkSide !== undefined) this.checkSide = state.checkSide;
    if (state.overlays !== undefined) this.overlays = state.overlays || { arrows: [], markers: [], zones: [] };
    this.render();
  };

  XiangqiBoard.prototype._renderZones = function () {
    this.gZones.innerHTML = '';
    var zones = (this.overlays && this.overlays.zones) || [];
    for (var i = 0; i < zones.length; i++) {
      var z = zones[i];
      if (z.type === 'palace-red' || z.type === 'palace-black') {
        var rMin = z.type === 'palace-red' ? 7 : 0;
        var rMax = z.type === 'palace-red' ? 9 : 2;
        var p1 = this._coord(rMin, 3);
        var p2 = this._coord(rMax, 5);
        var x = Math.min(p1.x, p2.x) - 18;
        var y = Math.min(p1.y, p2.y) - 18;
        this.gZones.appendChild(el('rect', {
          x: x, y: y,
          width: Math.abs(p2.x - p1.x) + 36,
          height: Math.abs(p2.y - p1.y) + 36,
          rx: 10,
          fill: z.type === 'palace-red' ? 'rgba(220, 38, 38, 0.10)' : 'rgba(37, 99, 235, 0.10)',
          stroke: z.type === 'palace-red' ? 'rgba(220, 38, 38, 0.45)' : 'rgba(37, 99, 235, 0.45)',
          'stroke-width': '2',
          'stroke-dasharray': '6 4'
        }));
      } else if (z.type === 'river') {
        var y1 = this._coord(4, 0).y;
        var y2 = this._coord(5, 0).y;
        this.gZones.appendChild(el('rect', {
          x: 42, y: Math.min(y1, y2) + 2,
          width: 456, height: Math.abs(y2 - y1) - 4,
          rx: 6,
          fill: 'rgba(14, 165, 233, 0.14)',
          stroke: 'rgba(14, 165, 233, 0.5)',
          'stroke-width': '1.8',
          'stroke-dasharray': '5 4'
        }));
      } else if (z.type === 'line' && z.from && z.to) {
        var lp1 = this._coord(z.from[0], z.from[1]);
        var lp2 = this._coord(z.to[0], z.to[1]);
        this.gZones.appendChild(el('line', {
          x1: lp1.x, y1: lp1.y, x2: lp2.x, y2: lp2.y,
          stroke: 'rgba(220, 38, 38, 0.55)',
          'stroke-width': '6',
          'stroke-dasharray': '10 6',
          'stroke-linecap': 'round'
        }));
      }
    }
  };

  XiangqiBoard.prototype._renderHighlights = function () {
    this.gHighlights.innerHTML = '';

    // Last move
    if (this.lastMove) {
      var pts = [this.lastMove.from, this.lastMove.to];
      for (var i = 0; i < pts.length; i++) {
        var lp = this._coord(pts[i][0], pts[i][1]);
        this.gHighlights.appendChild(el('rect', {
          x: lp.x - 24, y: lp.y - 24, width: 48, height: 48, rx: 10,
          fill: 'rgba(234, 179, 8, 0.22)',
          stroke: 'rgba(202, 138, 4, 0.7)',
          'stroke-width': '1.8'
        }));
      }
    }

    // Check halo on checked King
    if (this.checkSide) {
      var k = XQ.findGeneral(this.board, this.checkSide);
      if (k) {
        var kp = this._coord(k.r, k.c);
        this.gHighlights.appendChild(el('circle', {
          cx: kp.x, cy: kp.y, r: 27,
          fill: 'rgba(220, 38, 38, 0.28)',
          stroke: '#dc2626',
          'stroke-width': '3',
          class: 'xq-pulse-danger'
        }));
      }
    }

    // Selected square
    if (this.selected) {
      var sp = this._coord(this.selected.r, this.selected.c);
      this.gHighlights.appendChild(el('circle', {
        cx: sp.x, cy: sp.y, r: 26,
        fill: 'rgba(22, 163, 74, 0.16)',
        stroke: '#16a34a',
        'stroke-width': '3'
      }));
    }
  };

  XiangqiBoard.prototype._renderPieces = function () {
    this.gPieces.innerHTML = '';
    for (var r = 0; r < 10; r++) {
      for (var c = 0; c < 9; c++) {
        var p = this.board[r][c];
        if (!p) continue;
        var pt = this._coord(r, c);
        var info = XQ.PIECE_INFO[p.type];
        var isSel = this.selected && this.selected.r === r && this.selected.c === c;

        var g = el('g', {
          class: 'xq-piece' + (isSel ? ' xq-piece-selected' : ''),
          transform: 'translate(' + pt.x + ',' + pt.y + ')' + (isSel ? ' scale(1.07)' : '')
        });

        g.appendChild(el('circle', {
          cx: 0, cy: 0, r: 23.5,
          fill: p.side === 'r' ? 'url(#xq-piece-red)' : 'url(#xq-piece-black)',
          stroke: p.side === 'r' ? '#b91c1c' : '#d4af37',
          'stroke-width': '2',
          filter: 'url(#xq-piece-shadow)'
        }));

        g.appendChild(el('circle', {
          cx: 0, cy: 0, r: 19.5,
          fill: 'none',
          stroke: p.side === 'r' ? 'rgba(185, 28, 28, 0.55)' : 'rgba(212, 175, 55, 0.45)',
          'stroke-width': '1.1'
        }));

        var textFill = p.side === 'r' ? '#b91c1c' : '#fef3c7';

        if (this.labelMode === 'both') {
          g.appendChild(el('text', {
            x: 0, y: 2,
            'text-anchor': 'middle',
            fill: textFill,
            class: 'xq-piece-hanzi-sm'
          }, info.hanzi[p.side]));

          g.appendChild(el('text', {
            x: 0, y: 14.5,
            'text-anchor': 'middle',
            fill: p.side === 'r' ? '#7f1d1d' : '#fde68a',
            class: 'xq-piece-viet-sub'
          }, info.viet));
        } else if (this.labelMode === 'hanzi') {
          g.appendChild(el('text', {
            x: 0, y: 7.5,
            'text-anchor': 'middle',
            fill: textFill,
            class: 'xq-piece-hanzi-lg'
          }, info.hanzi[p.side]));
        } else {
          g.appendChild(el('text', {
            x: 0, y: 5,
            'text-anchor': 'middle',
            fill: textFill,
            class: 'xq-piece-viet-only'
          }, info.viet));
        }

        this.gPieces.appendChild(g);
      }
    }
  };

  XiangqiBoard.prototype._renderOverlays = function () {
    this.gOverlays.innerHTML = '';

    // Legal move indicators (drawn above pieces so capture rings are crisp)
    if (this.legalMoves && this.legalMoves.length > 0) {
      for (var i = 0; i < this.legalMoves.length; i++) {
        var m = this.legalMoves[i];
        var mp = this._coord(m.to[0], m.to[1]);
        var hasTarget = !!this.board[m.to[0]][m.to[1]];
        if (hasTarget) {
          this.gOverlays.appendChild(el('circle', {
            cx: mp.x, cy: mp.y, r: 24.5,
            fill: 'none',
            stroke: '#16a34a',
            'stroke-width': '3.2',
            'stroke-dasharray': '5 3'
          }));
        } else {
          this.gOverlays.appendChild(el('circle', {
            cx: mp.x, cy: mp.y, r: 8,
            fill: 'rgba(22, 163, 74, 0.72)',
            stroke: '#ffffff',
            'stroke-width': '1.8'
          }));
        }
      }
    }

    var markers = (this.overlays && this.overlays.markers) || [];
    for (var mi = 0; mi < markers.length; mi++) {
      var mk = markers[mi];
      var pt = this._coord(mk.r, mk.c);
      var color = mk.type === 'block' ? '#dc2626'
        : (mk.type === 'screen' ? '#d97706'
        : (mk.type === 'danger' ? '#dc2626'
        : (mk.type === 'target' ? '#16a34a' : '#2563eb')));

      this.gOverlays.appendChild(el('circle', {
        cx: pt.x, cy: pt.y, r: 26.5,
        fill: 'none',
        stroke: color,
        'stroke-width': '2.6',
        'stroke-dasharray': mk.type === 'screen' ? 'none' : '4 3'
      }));

      if (mk.type === 'block') {
        this.gOverlays.appendChild(el('text', {
          x: pt.x + 16, y: pt.y - 13,
          'text-anchor': 'middle',
          fill: '#ffffff',
          stroke: '#dc2626',
          'stroke-width': '3',
          'paint-order': 'stroke',
          class: 'xq-marker-x'
        }, '✕'));
      }

      if (mk.text) {
        var pillW = Math.max(46, mk.text.length * 6.4 + 12);
        var pillY = pt.y + 21;
        if (pillY > 576) pillY = pt.y - 31;
        this.gOverlays.appendChild(el('rect', {
          x: pt.x - pillW / 2, y: pillY, width: pillW, height: 17, rx: 8.5,
          fill: color, stroke: '#ffffff', 'stroke-width': '1'
        }));
        this.gOverlays.appendChild(el('text', {
          x: pt.x, y: pillY + 12,
          'text-anchor': 'middle',
          fill: '#ffffff',
          class: 'xq-overlay-pill-text'
        }, mk.text));
      }
    }

    var arrows = (this.overlays && this.overlays.arrows) || [];
    for (var ai = 0; ai < arrows.length; ai++) {
      var ar = arrows[ai];
      var fp = this._coord(ar.from[0], ar.from[1]);
      var tp = this._coord(ar.to[0], ar.to[1]);
      var dx = tp.x - fp.x;
      var dy = tp.y - fp.y;
      var dist = Math.sqrt(dx * dx + dy * dy) || 1;
      var ux = dx / dist, uy = dy / dist;
      var sx = fp.x + ux * 16;
      var sy = fp.y + uy * 16;
      var ex = tp.x - ux * 18;
      var ey = tp.y - uy * 18;

      var col = ar.color || '#16a34a';
      var markerId = col === '#2563eb' ? 'blue'
        : (col === '#d97706' ? 'amber'
        : (col === '#dc2626' ? 'red' : 'green'));

      this.gOverlays.appendChild(el('line', {
        x1: sx, y1: sy, x2: ex, y2: ey,
        stroke: col,
        'stroke-width': '4.5',
        'stroke-linecap': 'round',
        'stroke-dasharray': ar.dashed ? '8 6' : 'none',
        'marker-end': 'url(#xq-arrow-' + markerId + ')',
        opacity: '0.88'
      }));

      if (ar.label) {
        var mx = (sx + ex) / 2;
        var my = (sy + ey) / 2 - 8;
        var lw = Math.max(44, ar.label.length * 6.5 + 14);
        this.gOverlays.appendChild(el('rect', {
          x: mx - lw / 2, y: my - 10, width: lw, height: 18, rx: 9,
          fill: '#1e1b18', stroke: col, 'stroke-width': '1.4', opacity: '0.92'
        }));
        this.gOverlays.appendChild(el('text', {
          x: mx, y: my + 3,
          'text-anchor': 'middle',
          fill: '#fef3c7',
          class: 'xq-overlay-pill-text'
        }, ar.label));
      }
    }
  };

  XiangqiBoard.prototype.render = function () {
    this._renderZones();
    this._renderHighlights();
    this._renderPieces();
    this._renderOverlays();
  };

  XQ.XiangqiBoard = XiangqiBoard;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = XiangqiBoard;
  }
})(typeof window !== 'undefined' ? window : globalThis);
