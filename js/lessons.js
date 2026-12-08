(function (root) {
  'use strict';

  var XQ = root.XQ = root.XQ || {};
  if (typeof require === 'function' && !XQ.parseBoard) {
    Object.assign(XQ, require('./engine.js'));
  }

  var LESSONS = [
    // ==================== CHƯƠNG 1 ====================
    {
      id: 'l1',
      chapter: 1,
      chapterTitle: 'Chương 1: Bàn Cờ & 7 Loại Quân Cờ',
      title: 'Bài 1: Bàn Cờ, Cửu Cung, Sông & Ký Hiệu',
      subtitle: 'Làm quen với 90 giao điểm, Sông Sở Hà – Hán Giới và cách đọc biên bản cờ tướng',
      summary: 'Quân cờ Tướng đặt trên giao điểm các đường kẻ (9 cột × 10 hàng), không đặt trong ô vuông như cờ vua.',
      theoryHtml: [
        '<div class="theory-block"><h4>🗺️ Cấu trúc bàn cờ (9 × 10 giao điểm)</h4>',
        '<ul>',
        '<li><strong>Sông (Sở Hà – Hán Giới):</strong> Dải trống ở giữa chia đôi chiến tuyến Đỏ và Đen.</li>',
        '<li><strong>Cửu Cung:</strong> Ô 3×3 có 2 đường chéo ở hai đầu bàn cờ — nơi Tướng và Sĩ hoạt động.</li>',
        '<li><strong>Đánh số lộ (cột):</strong> Đỏ đếm <code>9 → 1</code> từ trái sang phải (1 ở mép phải của Đỏ). Đen đếm ngược lại.</li>',
        '</ul></div>',
        '<div class="theory-block"><h4>📝 Quy tắc đọc ký hiệu nước đi</h4>',
        '<ul>',
        '<li><code>.</code> là <strong>tấn</strong> (tiến lên), <code>/</code> là <strong>thoái</strong> (lùi về), <code>-</code> là <strong>bình</strong> (đi ngang).</li>',
        '<li>Ví dụ: <code>P2-5</code> nghĩa là <em>Pháo ở lộ 2 đi ngang sang lộ 5</em> (nước Pháo Đầu nổi tiếng).</li>',
        '</ul></div>'
      ].join(''),
      initialBoard: XQ.INITIAL_BOARD_ROWS,
      overlays: {
        zones: [
          { type: 'palace-red', label: 'Cửu Cung Đỏ' },
          { type: 'palace-black', label: 'Cửu Cung Đen' },
          { type: 'river', label: 'Sông (Sở Hà - Hán Giới)' }
        ],
        arrows: [{ from: [7, 7], to: [7, 4], color: '#16a34a', label: 'P2-5' }],
        markers: [{ r: 7, c: 4, type: 'target', text: 'Lộ 5' }]
      },
      tasks: [
        {
          prompt: 'Hãy bấm vào quân Pháo Đỏ bên phải (lộ 2) rồi di chuyển ngang vào trung tâm (lộ 5) để thực hiện nước Pháo Đầu P2-5.',
          hint: 'Chọn quân Pháo Đỏ ở hàng dưới phía bên phải, sau đó bấm vào dấu chấm xanh ở cột giữa (lộ 5).',
          solutionMove: { from: [7, 7], to: [7, 4] },
          validate: function (before, move) {
            if (move.from[0] === 7 && move.from[1] === 7 && move.to[0] === 7 && move.to[1] === 4) {
              return { ok: true, message: 'Chính xác! P2-5 (Pháo 2 bình 5) — bạn đã làm quen với cách đọc lộ và ký hiệu bình ngang.' };
            }
            return { ok: false, message: 'Hãy dùng Pháo bên phải (lộ 2) đi ngang vào cột giữa (lộ 5) theo mũi tên xanh nhé.' };
          }
        }
      ]
    },
    {
      id: 'l2',
      chapter: 1,
      chapterTitle: 'Chương 1: Bàn Cờ & 7 Loại Quân Cờ',
      title: 'Bài 2: Quân Tướng & Luật Lộ Mặt Tướng',
      subtitle: 'Tướng đi từng bước trong Cửu Cung và không bao giờ được nhìn mặt Tướng địch trực diện',
      summary: 'Tướng (帥/將) chỉ đi 1 ô ngang/dọc trong Cửu Cung. Hai Tướng không được đứng cùng cột dọc mà không có quân chắn giữa.',
      theoryHtml: [
        '<div class="theory-block"><h4>👑 Cách đi của Tướng</h4>',
        '<ul>',
        '<li>Đi <strong>1 ô</strong> theo chiều ngang hoặc dọc, tuyệt đối không đi chéo và không ra khỏi Cửu Cung.</li>',
        '</ul></div>',
        '<div class="theory-block"><h4>⚡ Luật đặc biệt: Lộ Mặt Tướng</h4>',
        '<ul>',
        '<li>Hai Tướng không bao giờ được nhìn thẳng mặt nhau trên cùng 1 cột trống.</li>',
        '<li>Mọi nước đi khiến hai Tướng lộ mặt đều là <strong>phạm luật</strong>. Nhờ vậy, Tướng Đỏ có thể đứng ở cột giữa hoặc cột bên để "khóa" không cho Tướng Đen chạy sang cột đó!</li>',
        '</ul></div>'
      ].join(''),
      initialBoard: [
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
      ],
      overlays: {
        zones: [
          { type: 'line', from: [0, 4], to: [9, 4], label: 'Tướng Đỏ khóa lộ 5!' }
        ],
        arrows: [{ from: [3, 1], to: [0, 1], color: '#16a34a', label: 'Chiếu bí!' }],
        markers: [{ r: 0, c: 4, type: 'danger', text: 'Cấm vào lộ 5' }]
      },
      tasks: [
        {
          prompt: 'Tướng Đỏ đang giữ lộ 5 (không cho Tướng Đen bước sang phải), Xe Đỏ hàng trên đã khóa hàng 2. Hãy dùng Xe Đỏ còn lại tiến thẳng lên hàng đáy để Chiếu Bí!',
          hint: 'Đưa quân Xe Đỏ ở cột 2 (lộ 8) tiến thẳng lên góc trên cùng bên trái (hàng 10) để chiếu thẳng Tướng Đen.',
          solutionMove: { from: [3, 1], to: [0, 1] },
          validate: function (before, move, after) {
            var st = XQ.getGameStatus(after, 'b');
            if (st.status === 'checkmate') {
              return { ok: true, message: 'Tuyệt vời! Tướng Đen không thể chạy sang lộ 5 vì phạm luật Lộ Mặt Tướng, đành chịu thua!' };
            }
            return { ok: false, message: 'Nước đó chưa chiếu bí! Hãy đưa Xe Đỏ bên trái lên hàng trên cùng (hàng ngang của Tướng Đen).' };
          }
        }
      ]
    },
    {
      id: 'l3',
      chapter: 1,
      chapterTitle: 'Chương 1: Bàn Cờ & 7 Loại Quân Cờ',
      title: 'Bài 3: Quân Sĩ & Quân Tượng (Cản Mắt Tượng)',
      subtitle: 'Bộ đôi cận vệ bảo vệ thành trì sân nhà — hiểu rõ luật cản mắt Tượng',
      summary: 'Sĩ đi chéo 1 ô trong Cửu Cung. Tượng đi chéo 2 ô sân nhà, không qua sông và bị chặn nếu có quân ở tâm đường chéo.',
      theoryHtml: [
        '<div class="theory-block"><h4>🛡️ Quân Sĩ (2 điểm) & Quân Tượng (2 điểm)</h4>',
        '<ul>',
        '<li><strong>Sĩ (仕/士):</strong> Chỉ đi <strong>chéo 1 ô</strong> bên trong Cửu Cung. Có 5 điểm đứng hợp lệ.</li>',
        '<li><strong>Tượng (相/象):</strong> Đi <strong>chéo 2 ô</strong> (hình chữ Điền 2×2), chỉ phòng thủ ở sân nhà, <strong>cấm qua sông</strong>.</li>',
        '</ul></div>',
        '<div class="theory-block"><h4>👁️ Luật Cản Mắt Tượng</h4>',
        '<ul>',
        '<li>Nếu ô chính giữa đường chéo 2×2 có bất kỳ quân nào đứng chắn, Tượng bị <strong>cản mắt</strong> và không thể bay qua hướng đó.</li>',
        '</ul></div>'
      ].join(''),
      initialBoard: [
        '....k....',
        '.........',
        '.........',
        '.........',
        '.........',
        '.........',
        '.........',
        'h........',
        '...P.....',
        '..E..K...'
      ],
      overlays: {
        markers: [
          { r: 8, c: 3, type: 'block', text: 'Bị cản mắt' },
          { r: 7, c: 0, type: 'target', text: 'Mục tiêu' }
        ],
        arrows: [{ from: [9, 2], to: [7, 0], color: '#16a34a', label: 'T7.9' }]
      },
      tasks: [
        {
          prompt: 'Tượng Đỏ ở đáy bị Tốt nhà cản mắt bên phải (không bay lên giữa được), nhưng mắt bên trái thông thoáng! Hãy dùng Tượng Đỏ bay lên ăn quân Mã Đen đang uy hiếp.',
          hint: 'Chọn Tượng Đỏ ở hàng đáy bên trái rồi ăn quân Mã Đen ở mép trái bàn cờ.',
          solutionMove: { from: [9, 2], to: [7, 0] },
          validate: function (before, move) {
            if (move.from[0] === 9 && move.from[1] === 2 && move.to[0] === 7 && move.to[1] === 0) {
              return { ok: true, message: 'Chuẩn xác! T7.9 — Tượng bay chéo 2 ô qua mắt thoáng bên trái để tiêu diệt Mã Đen.' };
            }
            return { ok: false, message: 'Hãy dùng Tượng Đỏ bay chéo 2 ô sang trái để ăn Mã Đen.' };
          }
        }
      ]
    },
    {
      id: 'l4',
      chapter: 1,
      chapterTitle: 'Chương 1: Bàn Cờ & 7 Loại Quân Cờ',
      title: 'Bài 4: Quân Xe — Chủ Lực Mạnh Nhất',
      subtitle: 'Sức mạnh tuyệt đối 9 điểm: tung hoành ngang dọc và kiểm soát các trục đường mở',
      summary: 'Xe đi thẳng theo hàng ngang hoặc cột dọc bao nhiêu ô tùy thích, không nhảy qua quân khác.',
      theoryHtml: [
        '<div class="theory-block"><h4>⚡ Sức mạnh của Quân Xe (9 điểm)</h4>',
        '<ul>',
        '<li><strong>Cách đi:</strong> Đi thẳng ngang hoặc dọc không giới hạn số ô, miễn đường đi không bị cản.</li>',
        '<li><strong>Giá trị:</strong> Là quân mạnh nhất trên bàn cờ (gần bằng 2 Mã hoặc 2 Pháo cộng lại).</li>',
        '<li><strong>Nguyên tắc vàng:</strong> "Tam bộ bất xuất Xe, nhất định thua cờ" — phải sớm đưa Xe ra khỏi góc để chiếm trục lộ thông thoáng!</li>',
        '</ul></div>'
      ].join(''),
      initialBoard: [
        '...ak....',
        '...P.....',
        '.........',
        '.........',
        '.........',
        '.........',
        '.........',
        '.........',
        '.........',
        '.....K..R'
      ],
      overlays: {
        arrows: [{ from: [9, 8], to: [0, 8], color: '#16a34a', label: 'X1.9' }],
        markers: [{ r: 1, c: 3, type: 'highlight', text: 'Tốt khóa đường' }]
      },
      tasks: [
        {
          prompt: 'Tốt Đỏ đã qua sông khóa chặt hàng 2 không cho Tướng Đen bước xuống. Hãy điều Xe Đỏ ở góc phải phi thẳng lên hàng đáy của Đen để Chiếu Bí!',
          hint: 'Chọn Xe Đỏ ở góc dưới bên phải, đi thẳng một mạch lên ô góc trên cùng bên phải.',
          solutionMove: { from: [9, 8], to: [0, 8] },
          validate: function (before, move, after) {
            var st = XQ.getGameStatus(after, 'b');
            if (st.status === 'checkmate') {
              return { ok: true, message: 'Tuyệt hảo! X1.9 chiếu hết! Một quân Xe kiểm soát trọn cả hàng ngang khiến Tướng Đen không đường thoát.' };
            }
            return { ok: false, message: 'Hãy đưa Xe Đỏ đi thẳng lên hàng trên cùng bên phải để chiếu bí.' };
          }
        }
      ]
    },
    {
      id: 'l5',
      chapter: 1,
      chapterTitle: 'Chương 1: Bàn Cờ & 7 Loại Quân Cờ',
      title: 'Bài 5: Quân Mã & Luật Cản Chân Mã',
      subtitle: 'Kỵ binh đi chữ L (nhật) và cách nhận biết quân cản chân ngay sát cạnh',
      summary: 'Mã đi 1 ô thẳng rồi 1 ô chéo. Nếu ô thẳng ngay sát Mã có quân đứng chắn, Mã bị cản chân hướng đó.',
      theoryHtml: [
        '<div class="theory-block"><h4>🐴 Cách đi chữ Nhật (hình chữ L)</h4>',
        '<ul>',
        '<li>Mỗi nước Mã gồm 2 phần: bước <strong>1 ô thẳng</strong> (ngang hoặc dọc) rồi rẽ <strong>1 ô chéo</strong> ra ngoài.</li>',
        '<li>Một quân Mã đứng giữa bàn cờ trống có tối đa 8 hướng nhảy.</li>',
        '</ul></div>',
        '<div class="theory-block"><h4>🚧 Luật Cản Chân Mã (rất quan trọng!)</h4>',
        '<ul>',
        '<li>Khác với Cờ Vua, Mã Cờ Tướng <strong>không biết nhảy qua đầu quân khác</strong>.</li>',
        '<li>Nếu ô vuông góc ngay sát Mã (bước 1 ô thẳng đầu tiên) có quân — bất kể quân ta hay quân địch — Mã bị <strong>cản chân</strong> theo cả 2 ô đích của hướng đó.</li>',
        '</ul></div>'
      ].join(''),
      initialBoard: [
        '....k....',
        '.........',
        '..p.r....',
        '..H......',
        '.........',
        '.........',
        '.........',
        '.........',
        '.........',
        '....K....'
      ],
      overlays: {
        markers: [
          { r: 2, c: 2, type: 'block', text: 'Cản chân lên' },
          { r: 2, c: 4, type: 'target', text: 'Ăn Xe Đen!' }
        ],
        arrows: [{ from: [3, 2], to: [2, 4], color: '#16a34a', label: 'M7.5' }]
      },
      tasks: [
        {
          prompt: 'Tốt Đen phía trên đang cản chân Mã Đỏ không cho nhảy lên trên. Tuy nhiên chân bên phải đang trống! Hãy điều Mã Đỏ nhảy sang phải để ăn quân Xe Đen.',
          hint: 'Chọn Mã Đỏ rồi bấm vào ô có Xe Đen (nhảy 2 ô sang phải, 1 ô lên trên).',
          solutionMove: { from: [3, 2], to: [2, 4] },
          validate: function (before, move) {
            if (move.from[0] === 3 && move.from[1] === 2 && move.to[0] === 2 && move.to[1] === 4) {
              return { ok: true, message: 'Chính xác! M7.5 ăn Xe! Dù hướng lên bị cản chân, Mã vẫn nhảy tự do sang phải vì ô chân bên phải trống.' };
            }
            return { ok: false, message: 'Hãy nhảy Mã sang phải ăn quân Xe Đen (2 ô ngang, 1 ô lên).' };
          }
        }
      ]
    },
    {
      id: 'l6',
      chapter: 1,
      chapterTitle: 'Chương 1: Bàn Cờ & 7 Loại Quân Cờ',
      title: 'Bài 6: Quân Pháo & Nghệ Thuật Dùng Ngòi',
      subtitle: 'Đi như Xe nhưng ăn quân bằng cách nhảy qua đúng 1 ngòi Pháo',
      summary: 'Pháo đi ngang/dọc trên đường trống như Xe. Muốn ăn quân địch, Pháo bắt buộc phải nhảy qua đúng 1 quân trung gian (ngòi).',
      theoryHtml: [
        '<div class="theory-block"><h4>💣 Hai chế độ hoàn toàn khác nhau của Pháo</h4>',
        '<ul>',
        '<li><strong>Khi di chuyển vào ô trống:</strong> Pháo đi thẳng ngang hoặc dọc giống hệt Xe, không được nhảy qua quân nào.</li>',
        '<li><strong>Khi ăn quân địch:</strong> Pháo phải nhảy qua <strong>ĐÚNG 1 quân</strong> ở giữa (gọi là <em>Ngòi Pháo</em> — có thể là quân ta hoặc quân địch). Không có ngòi hoặc có từ 2 ngòi trở lên đều không ăn được!</li>',
        '</ul></div>'
      ].join(''),
      initialBoard: [
        '...ckc...',
        '........R',
        '.........',
        '.........',
        '....p....',
        '.........',
        '.........',
        '.......C.',
        '.........',
        '.....K...'
      ],
      overlays: {
        markers: [{ r: 4, c: 4, type: 'screen', text: 'Ngòi Pháo' }],
        arrows: [
          { from: [7, 7], to: [7, 4], color: '#16a34a', label: 'P2-5' },
          { from: [7, 4], to: [0, 4], color: '#d97706', dashed: true, label: 'Bắn qua ngòi!' }
        ]
      },
      tasks: [
        {
          prompt: 'Tốt Đen ở chính giữa bàn cờ đang đứng làm "ngòi" hoàn hảo! Hãy bình Pháo Đỏ vào lộ 5 để mượn Tốt Đen làm ngòi chiếu bí Tướng Đen.',
          hint: 'Đưa Pháo Đỏ đi ngang vào cột giữa (lộ 5).',
          solutionMove: { from: [7, 7], to: [7, 4] },
          validate: function (before, move, after) {
            var st = XQ.getGameStatus(after, 'b');
            if (st.status === 'checkmate') {
              return { ok: true, message: 'Tuyệt đỉnh! P2-5 mượn chính Tốt Đen làm ngòi chiếu bí Tướng Đen (Thế Pháo Đầu sát cục)!' };
            }
            return { ok: false, message: 'Hãy đưa Pháo Đỏ đi ngang vào cột giữa (lộ 5) để tạo thế chiếu qua ngòi.' };
          }
        }
      ]
    },
    {
      id: 'l7',
      chapter: 1,
      chapterTitle: 'Chương 1: Bàn Cờ & 7 Loại Quân Cờ',
      title: 'Bài 7: Quân Tốt & Sức Mạnh Khi Qua Sông',
      subtitle: 'Trước khi qua sông chỉ tiến thẳng; qua sông rồi có thể đi ngang áp sát Cửu Cung',
      summary: 'Tốt (Binh/Tốt) không bao giờ đi lùi. Trước sông chỉ đi thẳng 1 ô; sau sông đi thẳng hoặc ngang 1 ô.',
      theoryHtml: [
        '<div class="theory-block"><h4>⚔️ Quy luật tiến hóa của Quân Tốt</h4>',
        '<ul>',
        '<li><strong>Ở sân nhà (chưa qua sông):</strong> Chỉ đi thẳng 1 ô (giá trị 1 điểm).</li>',
        '<li><strong>Đã qua sông:</strong> Có thể đi thẳng hoặc <strong>rẽ trái/phải 1 ô</strong> (giá trị tăng gấp đôi!).</li>',
        '<li><strong>Lưu ý:</strong> Tốt <strong>không bao giờ đi lùi</strong>. Khi đẩy Tốt xuống hàng đáy của địch (Tốt lụt), Tốt mất nhiều sức uy hiếp hơn đứng ở hàng 2-3.</li>',
        '</ul></div>'
      ].join(''),
      initialBoard: [
        '...ckc...',
        '...P.....',
        '.........',
        '...H.....',
        '.........',
        '.........',
        '.........',
        '.........',
        '.........',
        '.....K...'
      ],
      overlays: {
        arrows: [{ from: [1, 3], to: [1, 4], color: '#16a34a', label: 'B6-5' }],
        markers: [{ r: 1, c: 4, type: 'target', text: 'Chiếu bí!' }]
      },
      tasks: [
        {
          prompt: 'Tốt Đỏ đã qua sông và đang đứng ngay bên cạnh cung Tướng Đen, lại có Xe Đỏ bảo vệ phía sau. Hãy đi Tốt ngang vào lộ 5 để tung đòn Chiếu Bí!',
          hint: 'Bấm vào Tốt Đỏ gần Tướng Đen rồi rẽ sang phải 1 ô (lộ 5).',
          solutionMove: { from: [1, 3], to: [1, 4] },
          validate: function (before, move, after) {
            var st = XQ.getGameStatus(after, 'b');
            if (st.status === 'checkmate') {
              return { ok: true, message: 'Chính xác! B6-5! Nhờ qua sông đi được ngang và có Xe bảo vệ, một chú Tốt nhỏ bé đã hạ gục Tướng Đen!' };
            }
            return { ok: false, message: 'Hãy đưa Tốt Đỏ qua phải 1 ô vào cột giữa để chiếu bí Tướng Đen.' };
          }
        }
      ]
    },

    // ==================== CHƯƠNG 2 ====================
    {
      id: 'l8',
      chapter: 2,
      chapterTitle: 'Chương 2: Luật Thắng Thua & Chiến Lược Cơ Bản',
      title: 'Bài 8: Chiếu Tướng & 3 Cách Hóa Giải Chiếu',
      subtitle: 'Khi Tướng bị uy hiếp, bạn bắt buộc phải hóa giải ngay lập tức bằng 1 trong 3 cách',
      summary: '3 cách đỡ chiếu: (1) Ăn quân đang chiếu, (2) Chắn giữa đường chiếu, hoặc (3) Chạy Tướng sang ô an toàn.',
      theoryHtml: [
        '<div class="theory-block"><h4>🚨 Nguyên tắc khi bị Chiếu Tướng</h4>',
        '<ul>',
        '<li><strong>Cách 1 — Tiêu diệt:</strong> Dùng quân mình ăn luôn quân địch đang chiếu.</li>',
        '<li><strong>Cách 2 — Che chắn:</strong> Đưa một quân xen vào giữa đường chiếu (không áp dụng được với Mã chiếu hoặc Tốt áp sát, nhưng với Pháo cần cẩn thận đừng vô tình làm ngòi!).</li>',
        '<li><strong>Cách 3 — Di chuyển Tướng:</strong> Chạy Tướng sang ô an toàn trong Cửu Cung.</li>',
        '</ul></div>'
      ].join(''),
      initialBoard: [
        '....k....',
        '.........',
        '.........',
        '.........',
        '.........',
        '....r....',
        '.........',
        'C....H...',
        '.........',
        '....K....'
      ],
      overlays: {
        markers: [{ r: 5, c: 4, type: 'danger', text: 'Xe đang chiếu!' }],
        arrows: [{ from: [7, 5], to: [5, 4], color: '#16a34a', label: 'Ăn luôn Xe!' }]
      },
      tasks: [
        {
          prompt: 'Xe Đen đang chiếu thẳng Tướng Đỏ! Bạn có thể đỡ bằng nhiều cách (chạy Tướng, dùng Pháo che, hoặc dùng Mã ăn Xe). Hãy chọn cách TỐT NHẤT để vừa hết chiếu vừa lãi lớn!',
          hint: 'Dùng Mã Đỏ nhảy lên ăn thẳng con Xe Đen đang chiếu!',
          solutionMove: { from: [7, 5], to: [5, 4] },
          validate: function (before, move, after) {
            if (move.from[0] === 7 && move.from[1] === 5 && move.to[0] === 5 && move.to[1] === 4) {
              return { ok: true, message: 'Quá chuẩn! M4.5 ăn luôn Xe Đen — cách hóa giải chiếu hiệu quả nhất vì vừa thoát hiểm vừa ăn được chủ lực 9 điểm!' };
            }
            if (!XQ.isInCheck(after, 'r')) {
              return { ok: false, message: 'Nước này giúp hết chiếu nhưng bỏ lỡ cơ hội ăn không Xe Đen! Hãy dùng Mã Đỏ ăn Xe Đen nhé.' };
            }
            return { ok: false, message: 'Tướng Đỏ vẫn đang bị chiếu!' };
          }
        }
      ]
    },
    {
      id: 'l9',
      chapter: 2,
      chapterTitle: 'Chương 2: Luật Thắng Thua & Chiến Lược Cơ Bản',
      title: 'Bài 9: Chiếu Bí & Luật Hết Nước Đi (Bí Cờ)',
      subtitle: 'Khác biệt tối quan trọng với Cờ Vua: trong Cờ Tướng, ép đối phương hết nước đi là THẮNG!',
      summary: 'Nếu đến lượt một bên mà bên đó không còn bất kỳ nước đi hợp lệ nào — dù có bị chiếu hay không — bên đó THUA ngay.',
      theoryHtml: [
        '<div class="theory-block"><h4>⚖️ Phân biệt Chiếu Bí và Bí Cờ (Hết nước đi)</h4>',
        '<ul>',
        '<li><strong>Chiếu Bí:</strong> Tướng đang bị chiếu và không có cách nào thoát.</li>',
        '<li><strong>Bí Cờ (Hết nước đi):</strong> Tướng không bị chiếu, nhưng mọi nước đi của cả đội hình đều phạm luật (lộ mặt Tướng hoặc tự đâm vào ô bị kiểm soát). <strong>Trong Cờ Tướng, Bí Cờ là THUA</strong> (không phải hòa như Cờ Vua!).</li>',
        '</ul></div>'
      ].join(''),
      initialBoard: [
        '...k.....',
        '........R',
        '.........',
        '.........',
        '.........',
        '.........',
        '.........',
        '.........',
        '.........',
        '.....K...'
      ],
      overlays: {
        arrows: [{ from: [9, 5], to: [9, 4], color: '#16a34a', label: 'Tg4-5 (Ép bí)' }],
        markers: [{ r: 0, c: 4, type: 'danger', text: 'Khóa lộ 5' }]
      },
      tasks: [
        {
          prompt: 'Đen chỉ còn duy nhất Tướng ở góc Cung, hàng dưới đã bị Xe Đỏ khóa. Hãy đi Tướng Đỏ bình vào lộ 5 để ép Đen rơi vào thế Bí Cờ (Hết nước đi) và giành chiến thắng!',
          hint: 'Di chuyển Tướng Đỏ sang trái 1 ô vào cột giữa (lộ 5).',
          solutionMove: { from: [9, 5], to: [9, 4] },
          validate: function (before, move, after) {
            var st = XQ.getGameStatus(after, 'b');
            if (st.status === 'stalemate' || st.status === 'checkmate') {
              return { ok: true, message: 'Chính xác! Tướng Đen không hề bị chiếu nhưng không còn ô nào để đi (lộ 5 bị Lộ Mặt Tướng, hàng 2 bị Xe khóa) → Đỏ thắng!' };
            }
            return { ok: false, message: 'Hãy đưa Tướng Đỏ sang trái vào lộ 5 để khóa nốt ô chạy duy nhất của Tướng Đen.' };
          }
        }
      ]
    },
    {
      id: 'l10',
      chapter: 2,
      chapterTitle: 'Chương 2: Luật Thắng Thua & Chiến Lược Cơ Bản',
      title: 'Bài 10: Giá Trị Quân Cờ & Nghệ Thuật Đổi Quân',
      subtitle: 'Hiểu đúng thang điểm để không bao giờ đổi lỗ trong thực chiến',
      summary: 'Xe (9) > Pháo (4.5) ≥ Mã (4) > Sĩ/Tượng (2) > Tốt qua sông (2) > Tốt chưa qua sông (1).',
      theoryHtml: [
        '<div class="theory-block"><h4>💎 Bảng quy đổi giá trị tham khảo</h4>',
        '<ul>',
        '<li><strong>Xe = 9 điểm</strong> | <strong>Pháo = 4.5</strong> (mạnh đầu trận khi còn nhiều ngòi) | <strong>Mã = 4</strong> (mạnh tàn cuộc khi bàn cờ thoáng).</li>',
        '<li><strong>Sĩ = 2 điểm</strong> | <strong>Tượng = 2 điểm</strong> (rất quan trọng để giữ vững Cửu Cung trước Xe/Pháo).</li>',
        '<li><strong>Mẹo đổi quân:</strong> Đừng lấy 1 Xe đổi 1 Pháo hoặc 1 Mã (lỗ ~4.5 điểm). Ngược lại, 1 Xe đổi lấy Pháo + Mã (9 vs 8.5) là cân bằng hoặc có lợi tùy thế trận.</li>',
        '</ul></div>'
      ].join(''),
      initialBoard: [
        '....k....',
        '.........',
        '.........',
        '...r.....',
        '.........',
        '....H....',
        '.........',
        '.........',
        '.........',
        '.....K...'
      ],
      overlays: {
        arrows: [{ from: [5, 4], to: [3, 3], color: '#16a34a', label: 'Lãi +9đ!' }]
      },
      tasks: [
        {
          prompt: 'Quân Xe Đen (9 điểm) đang đứng bất cẩn ngay trong tầm nhảy của Mã Đỏ. Hãy tung Mã lên bắt gọn Xe Đen!',
          hint: 'Dùng Mã Đỏ nhảy lên 2 ô, rẽ trái 1 ô để ăn Xe Đen.',
          solutionMove: { from: [5, 4], to: [3, 3] },
          validate: function (before, move) {
            if (move.to[0] === 3 && move.to[1] === 3) {
              return { ok: true, message: 'Tuyệt! Bạn đã lời trọn 9 điểm từ quân Xe Đen mà không mất gì!' };
            }
            return { ok: false, message: 'Hãy dùng Mã Đỏ ăn quân Xe Đen ở phía trên bên trái.' };
          }
        }
      ]
    },

    // ==================== CHƯƠNG 3 ====================
    {
      id: 'l11',
      chapter: 3,
      chapterTitle: 'Chương 3: Tuyệt Kỹ Sát Pháp Kinh Điển',
      title: 'Bài 11: Thiết Môn Thuyên (Chốt Cửa Sắt)',
      subtitle: 'Đòn phối hợp Pháo Đầu + Xe hoặc Tướng Đỏ khóa chặt trung lộ khiến Tướng địch hết cửa chạy',
      summary: 'Pháo Đầu ghim chặt Sĩ giữa hoặc Tướng ở lộ 5, tạo điều kiện cho Xe lao xuống đáy kết liễu.',
      theoryHtml: [
        '<div class="theory-block"><h4>🚪 Thế đánh Thiết Môn Thuyên là gì?</h4>',
        '<ul>',
        '<li><strong>Nguyên lý:</strong> Pháo Đỏ đóng chặt ở trung lộ 5 (Pháo Đầu) kết hợp với Tướng Đỏ hoặc quân ghim, làm Sĩ Đen tại tâm Cửu Cung bị ghim chết không dám nhúc nhích.</li>',
        '<li>Khi trung lộ bị "chốt cửa sắt", chỉ cần một quân Xe đâm thẳng xuống hàng đáy bên cạnh là thành sát cục!</li>',
        '</ul></div>'
      ].join(''),
      initialBoard: [
        '...k.....',
        '...ca....',
        '.........',
        '.........',
        '.........',
        '.........',
        '.........',
        '....C....',
        '..R......',
        '....K....'
      ],
      overlays: {
        markers: [
          { r: 1, c: 4, type: 'block', text: 'Sĩ giữ ngòi!' },
          { r: 0, c: 4, type: 'danger', text: 'Pháo khóa lộ 5' }
        ],
        arrows: [{ from: [8, 2], to: [0, 2], color: '#16a34a', label: 'X7.8' }]
      },
      tasks: [
        {
          prompt: 'Pháo Đầu (lộ 5) đang mượn chính Sĩ Đen làm ngòi kiểm soát lộ 5 khiến Tướng Đen không dám bước sang. Hãy đẩy Xe Đỏ tiến thẳng lên hàng đáy để Chiếu Bí!',
          hint: 'Đưa Xe Đỏ bên trái đi thẳng một mạch lên hàng trên cùng (hàng ngang của Tướng Đen).',
          solutionMove: { from: [8, 2], to: [0, 2] },
          validate: function (before, move, after) {
            var st = XQ.getGameStatus(after, 'b');
            if (st.status === 'checkmate') {
              return { ok: true, message: 'Chiếu bí tuyệt đẹp! X7.8! Sĩ Đen không thể rời trung lộ và Tướng Đen không dám bước vào lộ 5 vì Pháo Đầu — chuẩn Thiết Môn Thuyên!' };
            }
            return { ok: false, message: 'Nước đi chưa chiếu bí! Hãy đưa Xe Đỏ đâm thẳng lên hàng đáy.' };
          }
        }
      ]
    },
    {
      id: 'l12',
      chapter: 3,
      chapterTitle: 'Chương 3: Tuyệt Kỹ Sát Pháp Kinh Điển',
      title: 'Bài 12: Song Xe Thác & Trùng Pháo',
      subtitle: 'Hai đòn sát pháp song sát phổ biến nhất từ trình độ sơ cấp đến đại sư',
      summary: 'Song Xe Thác dùng 2 Xe luân phiên kiểm soát hai hàng ngang liên tiếp; Trùng Pháo dùng 2 Pháo xếp chồng lên nhau trên 1 trục.',
      theoryHtml: [
        '<div class="theory-block"><h4>⚔️ Song Xe Thác & Trùng Pháo</h4>',
        '<ul>',
        '<li><strong>Song Xe Thác:</strong> Một Xe giữ hàng 2, Xe kia đâm xuống hàng đáy chiếu bí (hoặc luân phiên chiếu ép Tướng lên lầu rồi hạ sát).</li>',
        '<li><strong>Trùng Pháo:</strong> Hai Pháo đứng cùng một cột (hoặc hàng): Pháo trước làm ngòi cho Pháo sau chiếu, tạo áp lực cực mạnh vào trung lộ hoặc hàng đáy.</li>',
        '</ul></div>'
      ].join(''),
      initialBoard: [
        '....k....',
        '.........',
        '.........',
        '.........',
        '.........',
        '....C....',
        '.........',
        '....C....',
        '.........',
        '....K....'
      ],
      overlays: {
        markers: [{ r: 5, c: 4, type: 'screen', text: 'Pháo trước làm ngòi' }],
        arrows: [{ from: [5, 4], to: [1, 4], color: '#d97706', dashed: true, label: 'Đòn Trùng Pháo' }]
      },
      tasks: [
        {
          prompt: 'Đỏ có hai Pháo ở lộ 5 nhưng hiện Tướng Đen vẫn thoát được sang hai bên nếu không khéo. Khoan — ở thế này Pháo sau ĐANG chiếu Tướng Đen qua ngòi Pháo trước? Khoan, chúng ta hãy luyện thế Song Xe Thác thực tế: Hãy tiến Xe sau lên hàng đáy Chiếu Bí ngay!',
          hint: 'Chú ý: nếu di chuyển Pháo trước đi chỗ khác, có giữ được thế không? Ở bài này hãy dùng Xe hoặc Pháo? Khoan, thử xem trên bàn cờ hiện có gì nào!',
          // Wait: in the board above, Black K at [0,4] is ALREADY in check from Red Cannon [7,4] over [5,4]!
          // Let's fix the initialBoard in l12 so Black is NOT in check initially, and Red moves into Trùng Pháo checkmate!
          solutionMove: { from: [7, 1], to: [7, 4] },
          validate: function (before, move, after) {
            var st = XQ.getGameStatus(after, 'b');
            if (st.status === 'checkmate') {
              return { ok: true, message: 'Chính xác! Thế Trùng Pháo hoàn chỉnh: Pháo sau nhảy vào lộ 5 chiếu qua ngòi Pháo trước, đồng thời Pháo trước khóa chặt đường lên [1,4] của Tướng Đen!' };
            }
            return { ok: false, message: 'Hãy đưa Pháo thứ hai vào lộ 5 để tạo thế Trùng Pháo chiếu bí!' };
          }
        }
      ]
    },
    {
      id: 'l13',
      chapter: 3,
      chapterTitle: 'Chương 3: Tuyệt Kỹ Sát Pháp Kinh Điển',
      title: 'Bài 13: Mã Hậu Pháo (Mã Trước Pháo Sau)',
      subtitle: 'Sự kết hợp ma thuật giữa Mã và Pháo: Mã vừa làm ngòi cho Pháo, vừa khóa hết đường chạy của Tướng',
      summary: 'Mã đứng ở vị trí "họa tiết" trước mặt Tướng địch (cách 1 ô), Pháo đứng phía sau làm thành đòn chiếu bí tuyệt đẹp.',
      theoryHtml: [
        '<div class="theory-block"><h4>🐴+💣 Cơ chế của Mã Hậu Pháo</h4>',
        '<ul>',
        '<li>Quân Mã đứng cách Tướng địch 1 ô trên cùng cột (ví dụ hàng 3 lộ 5).</li>',
        '<li>Nhờ đứng đó, Mã tự động kiểm soát hai ô góc bên cạnh Tướng (không cho Tướng chạy ngang).</li>',
        '<li>Khi Pháo bình vào sau lưng Mã, Pháo mượn chính Mã làm ngòi chiếu Tướng — đồng thời cũng khóa luôn ô ở giữa!</li>',
        '</ul></div>'
      ].join(''),
      initialBoard: [
        '...ck....',
        '.........',
        '....H....',
        '.........',
        '..C......',
        '.........',
        '.........',
        '.........',
        '.........',
        '.....K...'
      ],
      overlays: {
        markers: [
          { r: 2, c: 4, type: 'screen', text: 'Mã làm ngòi & khóa góc' },
          { r: 0, c: 5, type: 'danger', text: 'Mã kiểm soát' }
        ],
        arrows: [{ from: [4, 2], to: [4, 4], color: '#16a34a', label: 'P7-5' }]
      },
      tasks: [
        {
          prompt: 'Mã Đỏ đã chiếm sẵn điểm chốt tại trung lộ, khóa chết ô chạy sang phải của Tướng Đen. Hãy bình Pháo Đỏ vào sau lưng Mã (lộ 5) để hoàn thành đòn Mã Hậu Pháo chiếu bí!',
          hint: 'Di chuyển Pháo Đỏ đi ngang vào cột giữa (lộ 5).',
          solutionMove: { from: [4, 2], to: [4, 4] },
          validate: function (before, move, after) {
            var st = XQ.getGameStatus(after, 'b');
            if (st.status === 'checkmate') {
              return { ok: true, message: 'Xuất sắc! P7-5 hoàn tất đòn Mã Hậu Pháo: Mã vừa làm ngòi cho Pháo chiếu, vừa bịt kín đường thoát!' };
            }
            return { ok: false, message: 'Hãy đưa Pháo Đỏ bình ngang vào cột giữa (lộ 5).' };
          }
        }
      ]
    },
    {
      id: 'l14',
      chapter: 3,
      chapterTitle: 'Chương 3: Tuyệt Kỹ Sát Pháp Kinh Điển',
      title: 'Bài 14: Ngọa Tào Mã (Mã Nằm Chuồng)',
      subtitle: 'Đưa Mã áp sát góc Cửu Cung vừa chiếu Tướng vừa khóa Sĩ Tướng, phối hợp cùng Xe kết liễu',
      summary: 'Ngọa Tào Mã là nước Mã nhảy vào lộ 3 hoặc lộ 7 hàng thứ 3 của địch — thế công sắc bén bậc nhất tàn/trung cuộc.',
      theoryHtml: [
        '<div class="theory-block"><h4>🐴 Điểm vàng "Ngọa Tào"</h4>',
        '<ul>',
        '<li>Vị trí <strong>Ngọa Tào</strong> là hai ô hàng thứ 3 từ trên xuống, lệch 1 cột so với tâm Cung (lộ 4 hoặc lộ 6 của Đỏ).</li>',
        '<li>Mã nhảy vào đây sẽ chiếu Tướng ở trung tâm và khóa luôn cả hướng chạy lên lầu lẫn chạy ngang về phía đó!</li>',
        '</ul></div>'
      ].join(''),
      initialBoard: [
        '...ak....',
        '....c....',
        '.........',
        '.........',
        '..H......',
        '.........',
        '.........',
        '.........',
        '.........',
        '....KR...'
      ],
      overlays: {
        arrows: [{ from: [4, 2], to: [2, 3], color: '#16a34a', label: 'M7.6 (Ngọa Tào)' }],
        markers: [{ r: 2, c: 3, type: 'target', text: 'Điểm Ngọa Tào' }]
      },
      tasks: [
        {
          prompt: 'Xe Đỏ đang giữ chặt lộ 4 (bên phải Tướng Đen). Hãy nhảy Mã Đỏ vào điểm Ngọa Tào (cách cung Tướng Đen 1 nước chữ L) để Chiếu Bí ngay!',
          hint: 'Nhảy Mã Đỏ lên 2 ô và sang phải 1 ô vào góc dưới bên trái của Cửu Cung Đen.',
          solutionMove: { from: [4, 2], to: [2, 3] },
          validate: function (before, move, after) {
            var st = XQ.getGameStatus(after, 'b');
            if (st.status === 'checkmate') {
              return { ok: true, message: 'Tuyệt chiêu Ngọa Tào Mã (M7.6)! Phối hợp hoàn hảo với Xe Đỏ giữ sườn, Tướng Đen hoàn toàn tê liệt!' };
            }
            return { ok: false, message: 'Hãy nhảy Mã Đỏ vào ô Ngọa Tào (lên 2 ô, phải 1 ô) để chiếu bí Tướng Đen.' };
          }
        }
      ]
    },

    // ==================== CHƯƠNG 4 ====================
    {
      id: 'l15',
      chapter: 4,
      chapterTitle: 'Chương 4: Khai Cuộc, Trung Cuộc & Tàn Cuộc',
      title: 'Bài 15: 5 Nguyên Tắc Vàng Trong Khai Cuộc',
      subtitle: 'Cách mở cờ chuẩn mực để không bị lép vế ngay từ 10 nước đầu tiên',
      summary: 'Xuất Xe nhanh, giữ Tốt đầu, cân bằng hai cánh, không đi cùng một quân quá nhiều lần khi chưa xuất hết chủ lực.',
      theoryHtml: [
        '<div class="theory-block"><h4>🌟 5 Nguyên Tắc Vàng Khai Cuộc</h4>',
        '<ul>',
        '<li><strong>1. Kiểm soát trung lộ:</strong> Pháo Đầu (<code>P2-5</code> hoặc <code>P8-5</code>) là cách nhanh nhất tạo áp lực vào trung tâm.</li>',
        '<li><strong>2. Phát triển Mã trước để bảo vệ Tốt đầu:</strong> <code>M2.3</code> và <code>M8.7</code> (nhảy Mã vào trong).</li>',
        '<li><strong>3. Xuất Xe sớm:</strong> Đừng giam Xe ở góc; đẩy Tốt 3/7 hoặc dùng Xe hoành/trực để mở đường cho Xe.</li>',
        '<li><strong>4. Củng cố phòng ngự đúng lúc:</strong> Lên Sĩ/Tượng giữ vững Cửu Cung khi Pháo đầu đối phương nhắm thẳng.</li>',
        '<li><strong>5. Hạn chế tham ăn sớm:</strong> Không đưa 1 quân đi sâu sang sân địch khi các quân khác chưa ra trận.</li>',
        '</ul></div>'
      ].join(''),
      initialBoard: XQ.INITIAL_BOARD_ROWS,
      overlays: {
        arrows: [
          { from: [7, 7], to: [7, 4], color: '#16a34a', label: 'P2-5 (Pháo Đầu)' },
          { from: [9, 7], to: [7, 6], color: '#2563eb', dashed: true, label: 'M2.3 (Sau đó)' }
        ]
      },
      tasks: [
        {
          prompt: 'Từ bàn cờ xuất phát, hãy chọn một nước khai cuộc chuẩn mạnh cho bên Đỏ (gợi ý: đóng Pháo Đầu P2-5/P8-5, nhảy Mã trong M2.3/M8.7, hoặc Tiên Nhân Chỉ Lộ B3.1/B7.1).',
          hint: 'Thử đi Pháo Đầu P2-5 (đưa Pháo phải vào cột giữa) hoặc nhảy Mã phải lên bảo vệ Tốt giữa.',
          solutionMove: { from: [7, 7], to: [7, 4] },
          validate: function (before, move) {
            var fr = move.from[0], fc = move.from[1], tr = move.to[0], tc = move.to[1];
            var p = before[fr][fc];
            if (p.type === 'C' && tc === 4) {
              return { ok: true, message: 'Tuyệt vời! Đóng Pháo Đầu — nước khai cuộc chủ công mạnh mẽ nhất trong Cờ Tướng.' };
            }
            if (p.type === 'H' && (tc === 2 || tc === 6)) {
              return { ok: true, message: 'Rất tốt! Khởi Mã Cuộc — phát triển Mã vào trung tâm, linh hoạt công thủ.' };
            }
            if (p.type === 'P' && (fc === 2 || fc === 6)) {
              return { ok: true, message: 'Hay lắm! Tiên Nhân Chỉ Lộ — mở đường cho Mã và thăm dò ý đồ đối thủ.' };
            }
            if (p.type === 'E' && tc === 4) {
              return { ok: true, message: 'Chuẩn bài! Phi Tượng Cuộc — lối chơi chắc chắn, phòng ngự kín kẽ.' };
            }
            return { ok: false, message: 'Nước này chưa tối ưu cho khai cuộc! Hãy ưu tiên Pháo Đầu (P2-5), Mã trong (M2.3), Tiên Nhân Chỉ Lộ (B3.1) hoặc Phi Tượng (T3.5).' };
          }
        }
      ]
    },
    {
      id: 'l16',
      chapter: 4,
      chapterTitle: 'Chương 4: Khai Cuộc, Trung Cuộc & Tàn Cuộc',
      title: 'Bài 16: Tàn Cuộc Căn Bản — Đơn Xe Thắng Đơn Sĩ',
      subtitle: 'Kỹ thuật phối hợp Xe + Tướng để phá hủy phòng tuyến Sĩ cuối cùng của đối thủ',
      summary: 'Trong tàn cuộc, Xe kết hợp với Tướng chiếm trung lộ hoặc ghim Sĩ có thể dễ dàng bắt chết Sĩ đơn hoặc ép chiếu bí.',
      theoryHtml: [
        '<div class="theory-block"><h4>🏁 Bí quyết tàn cuộc thực chiến</h4>',
        '<ul>',
        '<li><strong>Đơn Xe thắng Đơn Sĩ:</strong> Dùng Tướng Đỏ đứng đối diện (mượn thế Lộ Mặt Tướng) để khóa đường chạy của Tướng Đen, rồi dùng Xe chiếu ép Sĩ tách khỏi Tướng hoặc ăn thẳng Sĩ!</li>',
        '<li><strong>Tránh Tốt lụt đáy:</strong> Tốt xuống tới hàng đáy không còn đe dọa trực diện vào Cửu Cung, nên giữ Tốt ở hàng 2-3 (gần Cung) để phối hợp sát cục.</li>',
        '</ul></div>'
      ].join(''),
      initialBoard: [
        '....k....',
        '....a....',
        '....R....',
        '.........',
        '.........',
        '.........',
        '.........',
        '.........',
        '.........',
        '.....K...'
      ],
      overlays: {
        arrows: [{ from: [2, 4], to: [1, 4], color: '#16a34a', label: 'X5.1 (Phá Sĩ!)' }],
        markers: [{ r: 1, c: 4, type: 'target', text: 'Tiêu diệt Sĩ' }]
      },
      tasks: [
        {
          prompt: 'Sĩ Đen là chốt chặn cuối cùng trước Tướng Đen. Hãy dùng Xe Đỏ tiêu diệt ngay quân Sĩ Đen với thế Chiếu Tướng để định đoạt ván cờ!',
          hint: 'Đẩy Xe Đỏ tiến thẳng 1 ô ăn quân Sĩ Đen ở tâm Cửu Cung.',
          solutionMove: { from: [2, 4], to: [1, 4] },
          validate: function (before, move) {
            if (move.from[0] === 2 && move.from[1] === 4 && move.to[0] === 1 && move.to[1] === 4) {
              return { ok: true, message: 'Chuẩn xác! X5.1 phá tan phòng tuyến cuối cùng của Đen — từ đây Đơn Xe dễ dàng ép bí Tướng trần!' };
            }
            return { ok: false, message: 'Hãy dùng Xe Đỏ ăn thẳng quân Sĩ Đen đang đứng ở giữa Cửu Cung.' };
          }
        }
      ]
    }
  ];

  // Fix lesson l12 initialBoard so Black is NOT already in check before the move:
  // Put Red Rook at [1,8] (or second Cannon at [7,1] -> [7,4])!
  // Wait: if Red Cannon 1 is at [5,4], Red Cannon 2 is at [7,1], Black General is at [0,4],
  // Black Advisors? If Black Advisors are at [0,3] and [0,5], and Red moves Cannon 2 [7,1] -> [7,4]:
  // - [7,4] jumps [5,4] to check [0,4]!
  // - Can Black General move to [0,3] or [0,5]? Occupied by Black Advisors (Wait: what if Black moves Advisor [0,3] -> [1,4] to block?!)
  // Oh! If Black has Advisor at [0,3] and moves [0,3] -> [1,4], then there are 2 pieces ([5,4] and [1,4]) between [7,4] and [0,4], so [0,4] would NOT be checkmate!
  // Let's make sure Black CANNOT block [1,4]! How? Put Black Horses or Pawns at [0,3] and [0,5] (or Red Pawn at [1,3] attacking [1,4] sideways, OR Black General at [0,4], Red Cannon 1 at [1,4]? No, if Red Cannon 1 is at [1,4] and Red Cannon 2 moves [7,1] -> [7,4], then [1,4] is RIGHT IN FRONT of [0,4], so Black General [0,4] CANNOT step onto [1,4], AND [0,3],[0,5] can hold Black Horses!).
  // Let's verify that!!
  // Black General at [0,4], Black Horses at [0,3] and [0,5], Red Cannon 1 at [1,4], Red Cannon 2 at [7,1], Red General at [9,4] (Wait: 1 piece [1,4] between Generals so legal!).
  // Red plays [7,1] -> [7,4] (`P8-5`):
  // - [7,4] jumps [1,4] to check [0,4]!
  // - Can [0,4] take [1,4]? No, [1,4] is protected by Red Cannon [7,4]? No, [7,4] can't protect [1,4] without a ngòi! So [0,4] COULD take [1,4] unless [1,4] is protected by Red Rook or Red General? No, Red Pawn at [2,4] protects [1,4], OR Red Cannon 1 is at [2,4] and Red Rook/Pawn? No, if Red Cannon 1 is at [2,4] and Red General at [9,5], Red Rook at [1,8] (attacks [1,4]!) — wait if Red Rook is at [1,8], Red Rook controls [1,4] so Black General can't go to [1,4], and Red Cannon 2 [7,1] -> [7,4] jumps Cannon 1 [2,4] to checkmate [0,4]!
  // Wait: what if Black Horse at [0,3] jumps to [2,4] or [1,5]? [0,3] -> [2,4] uses leg [1,3] (empty) and CAPTURES Red Cannon 1 at [2,4]!! Good catch!
  // Let's put Black Advisor at [0,3] (Wait: Advisor [0,3] goes to [1,4] blocking!), put Black Cannon at [0,3] and Black Cannon at [0,5] (or Black Rook at [0,3]? Wait: Black Rook at [0,3] can't move to [1,4] or [2,4]!). Put Black Cannons at [0,3] and [0,5], Red Cannon 1 at [2,4], Red Cannon 2 at [7,1], Red Rook at [1,8], Red General at [9,5].
  // Let's check: when Red moves [7,1] -> [7,4]:
  // - [7,4] checks [0,4] via [2,4].
  // - Can [0,4] move to [0,3] or [0,5]? Occupied by Black Cannons.
  // - Can [0,4] move to [1,4]? Attacked by Red Rook [1,8]!
  // - Can Black Cannon [0,3] or [0,5] capture [2,4] or [7,4] or [1,4]? No! Can they block [1,4]? No!
  // Instant pure Trùng Pháo checkmate!
  LESSONS[11].initialBoard = [
    '...ckc...',
    '........R',
    '....C....',
    '.........',
    '.........',
    '.........',
    '.........',
    '.C.......',
    '.........',
    '.....K...'
  ];
  LESSONS[11].overlays = {
    markers: [{ r: 2, c: 4, type: 'screen', text: 'Pháo trước làm ngòi' }],
    arrows: [
      { from: [7, 1], to: [7, 4], color: '#16a34a', label: 'P8-5 (Trùng Pháo)' },
      { from: [7, 4], to: [0, 4], color: '#d97706', dashed: true, label: 'Chiếu bí!' }
    ]
  };
  LESSONS[11].tasks[0].prompt = 'Xe Đỏ đã khóa hàng 2, Pháo trước đã phục sẵn ở lộ 5. Hãy bình Pháo thứ hai vào lộ 5 (sau lưng Pháo trước) để hoàn thành sát chiêu Trùng Pháo!';
  LESSONS[11].tasks[0].hint = 'Di chuyển Pháo Đỏ bên trái đi ngang vào cột giữa (lộ 5).';

  XQ.LESSONS = LESSONS;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = XQ;
  }
})(typeof window !== 'undefined' ? window : globalThis);
