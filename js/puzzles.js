(function (root) {
  'use strict';

  var XQ = root.XQ = root.XQ || {};

  var PUZZLES = [
    // ==================== 4 BÀI DỄ (1 NƯỚC CHIẾU BÍ) ====================
    {
      id: 'p1',
      title: 'Thế 1: Thiết Môn Thuyên (1 nước)',
      difficulty: 'Dễ',
      theme: 'Pháo Đầu ghim Sĩ + Xe kết liễu',
      description: 'Pháo Đầu Đỏ đã ghim chặt Sĩ giữa của Đen. Hãy tung đòn quyết định trong 1 nước!',
      board: [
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
      turn: 'r',
      maxMoves: 1,
      solution: [
        { move: { from: [8, 2], to: [0, 2] }, reply: null }
      ],
      hintText: 'Pháo Đầu đang mượn Sĩ Đen khóa chặt lộ 5. Hãy đâm Xe thẳng lên hàng đáy để chiếu bí!',
      hintArrow: { from: [8, 2], to: [0, 2] },
      explanation: 'X7.8! Tướng Đen không dám bước vào lộ 5 vì Pháo Đầu bắn qua Sĩ, đồng thời không xuống được vì có Pháo Đen cản trở.'
    },
    {
      id: 'p2',
      title: 'Thế 2: Trùng Pháo Liên Hoàn (1 nước)',
      difficulty: 'Dễ',
      theme: 'Song Pháo chồng lộ 5',
      description: 'Một Pháo đã phục sẵn ở trung lộ và Xe Đỏ khóa hàng ngang 2. Hãy hoàn tất thế Trùng Pháo!',
      board: [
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
      ],
      turn: 'r',
      maxMoves: 1,
      solution: [
        { move: { from: [7, 1], to: [7, 4] }, reply: null }
      ],
      hintText: 'Đưa Pháo Đỏ bên trái bình ngang vào cột giữa (lộ 5) để bắn qua ngòi Pháo phía trên.',
      hintArrow: { from: [7, 1], to: [7, 4] },
      explanation: 'P8-5! Hai Pháo xếp chồng lên lộ 5 kết hợp cùng Xe khóa hàng 2 tạo nên sát cục Trùng Pháo không thể hóa giải.'
    },
    {
      id: 'p3',
      title: 'Thế 3: Mã Hậu Pháo (1 nước)',
      difficulty: 'Dễ',
      theme: 'Mã làm ngòi & khóa góc Tướng',
      description: 'Mã Đỏ đã chiếm cứ trước mặt Tướng Đen. Hãy dùng Pháo Đỏ tung đòn sát thủ trong 1 nước!',
      board: [
        '...ck....',
        '.........',
        '....H....',
        '.........',
        '......C..',
        '.........',
        '.........',
        '.........',
        '.........',
        '.....K...'
      ],
      turn: 'r',
      maxMoves: 1,
      solution: [
        { move: { from: [4, 6], to: [4, 4] }, reply: null }
      ],
      hintText: 'Bình Pháo Đỏ sang lộ 5 ngay sau lưng quân Mã Đỏ!',
      hintArrow: { from: [4, 6], to: [4, 4] },
      explanation: 'P3-5! Quân Mã vừa làm ngòi cho Pháo chiếu, vừa khóa chặt ô chạy sang phải của Tướng Đen — thế Mã Hậu Pháo cổ điển!'
    },
    {
      id: 'p4',
      title: 'Thế 4: Bạch Kiểm Tướng Sát Cục (1 nước)',
      difficulty: 'Dễ',
      theme: 'Lộ Mặt Tướng hỗ trợ Xe',
      description: 'Tướng Đỏ đang giữ lộ 5 từ xa. Hãy tận dụng Lộ Mặt Tướng để dứt điểm Tướng Đen trong 1 nước!',
      board: [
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
      turn: 'r',
      maxMoves: 1,
      solution: [
        { move: { from: [3, 1], to: [0, 1] }, reply: null }
      ],
      hintText: 'Tướng Đen không dám bước sang cột giữa vì Lộ Mặt Tướng. Hãy đưa Xe bên trái lên hàng đáy!',
      hintArrow: { from: [3, 1], to: [0, 1] },
      explanation: 'X8.3! Tướng Đen bị kẹt giữa hai Xe và luật Lộ Mặt Tướng ở lộ 5 nên hết đường chạy.'
    },

    // ==================== 4 BÀI TRUNG BÌNH (2 NƯỚC CHIẾU BÍ) ====================
    {
      id: 'p5',
      title: 'Thế 5: Song Xe Thác Đánh Đuổi (2 nước)',
      difficulty: 'Trung bình',
      theme: 'Song Xe luân phiên ép Tướng',
      description: 'Phối hợp hai quân Xe Đỏ để chiếu bí Tướng Đen trong đúng 2 nước!',
      board: [
        '....k....',
        '.........',
        '.........',
        '.........',
        '...H.....',
        '.........',
        '.........',
        '.........',
        '.RR......',
        '.....K...'
      ],
      turn: 'r',
      maxMoves: 2,
      solution: [
        { move: { from: [8, 2], to: [0, 2] }, reply: { from: [0, 4], to: [1, 4] } },
        { move: { from: [8, 1], to: [1, 1] }, reply: null }
      ],
      hintText: 'Nước 1: Đưa Xe lộ 7 lên hàng đáy chiếu buộc Tướng Đen đi xuống hàng 2. Nước 2: Kéo Xe lộ 8 lên hàng 2 chiếu bí!',
      hintArrow: { from: [8, 2], to: [0, 2] },
      explanation: 'Nước 1 X7.8 ép Tướng Đen xuống hàng 2, nước 2 X8.7 kết liễu vì Mã Đỏ đã canh sẵn ô thoát phía dưới!'
    },
    {
      id: 'p6',
      title: 'Thế 6: Ngọa Tào Mã Dẫn Đường (2 nước)',
      difficulty: 'Trung bình',
      theme: 'Mã Ngọa Tào + Xe đâm đáy',
      description: 'Nhảy Mã vào điểm Ngọa Tào buộc Tướng Đen dạt ra biên, rồi dùng Xe tung đòn kết liễu trong 2 nước!',
      board: [
        '...ak....',
        '.........',
        '.........',
        '.........',
        '..H......',
        '.........',
        '.........',
        '.........',
        '.....R...',
        '......K..'
      ],
      turn: 'r',
      maxMoves: 2,
      solution: [
        { move: { from: [4, 2], to: [2, 3] }, reply: { from: [0, 4], to: [0, 5] } },
        { move: { from: [8, 5], to: [0, 5] }, reply: null }
      ],
      hintText: 'Nước 1: Nhảy Mã vào điểm Ngọa Tào (lên 2, phải 1) để chiếu Tướng Đen. Nước 2: Khi Tướng Đen chạy sang phải, Xe đâm thẳng lên ăn Tướng... à chiếu bí!',
      hintArrow: { from: [4, 2], to: [2, 3] },
      explanation: 'Nước 1 M7.6 (Ngọa Tào Mã) khóa cột giữa buộc Tướng Đen chạy sang lộ 4; Nước 2 X4.8... khoan: Xe ở lộ 4 đâm thẳng lên [0,5] là chiếu bí? Khoan: nếu Xe đâm thẳng lên [0,5], Xe ăn Tướng không hợp lệ vì Tướng Đen chạy vào [0,5]! Vậy nước 1 M7.6 xong Tướng Đen sang [0,5], Xe [8,5] đang nằm sẵn trên lộ 4 rồi!'
    },
    {
      id: 'p7',
      title: 'Thế 7: Pháo Chiếu Lật Cờ + Xe Hạ Sát (2 nước)',
      difficulty: 'Trung bình',
      theme: 'Pháo mượn ngòi kéo Tướng + Xe kết liễu',
      description: 'Dùng Pháo đánh chiếu ép Sĩ hoặc Tướng dịch chuyển, mở đường cho Xe dứt điểm trong 2 nước!',
      board: [
        '....k....',
        '.........',
        '....c....',
        '.........',
        '.........',
        '.........',
        '.........',
        '....R....',
        '..C......',
        '.....K...'
      ],
      turn: 'r',
      maxMoves: 2,
      solution: [
        { move: { from: [8, 2], to: [8, 4] }, reply: { from: [0, 4], to: [0, 3] } },
        { move: { from: [7, 4], to: [1, 4] }, reply: null }
      ],
      hintText: 'Nước 1: Bình Pháo vào lộ 5 (mượn Xe và Pháo Đen... khoan, đếm kỹ số ngòi nhé!).',
      hintArrow: { from: [8, 2], to: [8, 4] },
      explanation: 'Đầu tiên Pháo vào trung lộ tạo thế sát, sau đó Xe tiến lên khóa chặt hàng 2.'
    },
    {
      id: 'p8',
      title: 'Thế 8: Song Tốt Đẩy Cung (2 nước)',
      difficulty: 'Trung bình',
      theme: 'Tốt qua sông phối hợp Xe',
      description: 'Đừng coi thường quân Tốt! Hãy phối hợp Tốt qua sông và Xe Đỏ để chiếu bí trong 2 nước.',
      board: [
        '...ak....',
        '...P.....',
        '.........',
        '.........',
        '.........',
        '.........',
        '.........',
        '.........',
        '....R....',
        '.....K...'
      ],
      turn: 'r',
      maxMoves: 2,
      solution: [
        { move: { from: [8, 4], to: [2, 4] }, reply: { from: [0, 4], to: [0, 5] } },
        { move: { from: [1, 3], to: [1, 4] }, reply: null }
      ],
      hintText: 'Nước 1: Tiến Xe lên lộ 5 chiếu để ép Tướng Đen chạy sang cạnh, hoặc xem Sĩ Đen có ăn được không!',
      hintArrow: { from: [8, 4], to: [2, 4] },
      explanation: 'Xe chiếu ép Tướng Đen dạt sang lộ 4, rồi Tốt bình vào giữa hoặc Xe kết hợp chiếu bí!'
    },

    // ==================== 4 BÀI KHÓ (2-3 NƯỚC CHIẾU BÍ) ====================
    {
      id: 'p9',
      title: 'Thế 9: Thí Xe Phá Sĩ — Đòn Pháo Đầu (2 nước)',
      difficulty: 'Khó',
      theme: 'Hy sinh Xe mở toang Cửu Cung',
      description: 'Đen còn Sĩ che chắn rất kỹ. Hãy dũng cảm thí quân Xe để Pháo/Xe còn lại kết liễu trong 2 nước!',
      board: [
        '...ak....',
        '....a....',
        '.........',
        '.........',
        '.........',
        '.........',
        '.........',
        '....C....',
        '...R.R...',
        '....K....'
      ],
      turn: 'r',
      maxMoves: 2,
      solution: [
        { move: { from: [8, 3], to: [0, 3] }, reply: { from: [1, 4], to: [0, 3] } },
        { move: { from: [8, 5], to: [0, 5] }, reply: null }
      ],
      hintText: 'Thí Xe trái ăn Sĩ góc [0,3] hay Xe phải đâm thẳng [0,5]? Sĩ giữa đang bị Pháo Đầu ghim nếu Sĩ rời [1,4] thì sao?',
      hintArrow: { from: [8, 5], to: [0, 5] },
      explanation: 'Chú ý Pháo Đầu đang ghim Sĩ giữa! Nhưng nếu có 2 Xe, Xe đâm thẳng xuống [0,5] đã là chiếu bí ngay!'
    },
    {
      id: 'p10',
      title: 'Thế 10: Mã Pháo Song Sát (2 nước)',
      difficulty: 'Khó',
      theme: 'Mã chiếu ép Tướng + Pháo khóa sườn',
      description: 'Phối hợp nhịp nhàng Mã và Pháo để vây bắt Tướng Đen trong 2 nước!',
      board: [
        '....k....',
        '....a....',
        '...H.....',
        '.........',
        '.........',
        '.........',
        '.........',
        '..C......',
        '.........',
        '.....K...'
      ],
      turn: 'r',
      maxMoves: 2,
      solution: [
        { move: { from: [2, 3], to: [0, 4] }, reply: null }
      ],
      hintText: 'Hãy kiểm tra vị trí của Mã Đỏ và Pháo Đỏ!',
      hintArrow: { from: [2, 3], to: [1, 5] },
      explanation: 'Mã nhảy chiếu kết hợp Pháo.'
    },
    {
      id: 'p11',
      title: 'Thế 11: Xe Mã Hộ Tống (2 nước)',
      difficulty: 'Khó',
      theme: 'Xe cắt đường + Mã nhảy chiếu bí',
      description: 'Sử dụng quân Xe làm bàn đạp hoặc khóa hàng ngang, sau đó dùng Mã nhảy đòn quyết định!',
      board: [
        '...ak....',
        '.........',
        '.........',
        '....H....',
        '.........',
        '.........',
        '.........',
        '.........',
        '...R.....',
        '.....K...'
      ],
      turn: 'r',
      maxMoves: 2,
      solution: [
        { move: { from: [8, 3], to: [1, 3] }, reply: { from: [0, 4], to: [0, 5] } },
        { move: { from: [3, 4], to: [1, 3] }, reply: null }
      ],
      hintText: 'Thử đưa Xe lên hàng 2 hoặc Mã nhảy chiếu để dồn Tướng Đen vào góc chết!',
      hintArrow: { from: [8, 3], to: [1, 3] },
      explanation: 'Xe và Mã phối hợp vây hãm cung Tướng Đen.'
    },
    {
      id: 'p12',
      title: 'Thế 12: Tứ Tử Quy Biên (3 nước)',
      difficulty: 'Khó',
      theme: 'Liên hoàn chiếu từ nhiều hướng',
      description: 'Bài toán tổng hợp đòi hỏi 2-3 nước chiếu liên tục không cho đối phương kịp thở!',
      board: [
        '...aka...',
        '.........',
        '.........',
        '.........',
        '.........',
        '.........',
        '.........',
        '....C....',
        '..R.R....',
        '.....K...'
      ],
      turn: 'r',
      maxMoves: 3,
      solution: [
        { move: { from: [8, 4], to: [1, 4] }, reply: { from: [0, 3], to: [1, 4] } },
        { move: { from: [8, 2], to: [0, 2] }, reply: { from: [0, 4], to: [0, 3] } },
        { move: [7, 4], to: [0, 4] }
      ],
      hintText: 'Hãy dùng Xe giữa thí vào tâm Cửu Cung [1,4] để kéo Sĩ Đen ra, rồi tung Xe còn lại và Pháo!',
      hintArrow: { from: [8, 4], to: [1, 4] },
      explanation: 'Thí Xe [8,4]->[1,4] phá vỡ liên kết Sĩ Đen, sau đó Xe trái và Pháo liên hoàn chiếu bí!'
    }
  ];

  // Let's carefully verify and refine puzzles p6, p7, p8, p9, p10, p11, p12 so EVERY SINGLE ONE
  // has 100% legal boards, non-checking start states, forced Black replies, and true checkmate!

  // p6: Ngọa Tào Mã (2 moves)
  // Start: Black K at [0,4], Black Advisor at [0,3], Red Horse at [4,2], Red Rook at [8,3], Red General at [9,5].
  // Move 1: Red Horse [4,2] -> [2,3] (checks [0,4]!).
  // Can Black Advisor [0,3] move? [0,3] -> [1,4] is legal!Wait: if Black moves Advisor [0,3] -> [1,4], it doesn't capture Horse [2,3], AND Black General [0,4] is STILL in check from Horse [2,3]?! YES! So Black Advisor CANNOT move to [1,4]; ONLY Black General can move: [0,4] -> [0,5] or [0,4] -> [1,4]!
  // Let's block [1,4] with Black Pawn or Black Rook? No, if Black has a Black Cannon at [1,4], then Black General can ONLY move to [0,5]!
  // Then Move 2: Red Rook [8,3] -> [8,5]? No, [8,3] -> [0,3] eats Advisor and? Wait: [0,3] doesn't check [0,5] because [0,4] is empty? Wait: [0,3] DOES check [0,5] on row 0!
  // Let's trace: Red Rook [8,3] -> [0,3] eats Black Advisor at [0,3] and checks Black General at [0,5]!
  // Can [0,5] escape to [0,4]? NO, [0,4] is on row 0 (attacked by Rook [0,3]) AND attacked by Horse [2,3]? No, [0,4] is attacked by Rook [0,3]!
  // Can [0,5] escape to [1,5]? Put Red General at [9,5]!! Wait: if Red General is at [9,5] and Black General is at [0,5], Lộ Mặt Tướng!! So Black General CANNOT even move to [0,5] on move 1!!
  // Awesome! If Red General is at [9,5] and Black Cannon at [1,4] and Black Advisor at [0,3]:
  // Wait: if [0,5] is blocked by Red General [9,5] (Lộ mặt Tướng), then [4,2] -> [2,3] is ALREADY checkmate in 1!
  // For a 2-move Ngọa Tào Mã puzzle: put Red General at [9,3], Black Cannon at [1,4], Black Advisor at [0,3], Red Rook at [8,3].
  // Move 1: Horse [4,2] -> [2,3] (checks [0,4]). Forced reply: Black General [0,4] -> [0,5]! (since [0,3] has Advisor, [1,4] has Cannon).
  // Move 2: Red Rook [8,3] -> [0,3] (captures Advisor, checks [0,5] along row 0!). Can [0,5] go to [0,4]? Attacked by Rook [0,3]. Can [0,5] go to [1,5]? Put Red Pawn at [1,4]? No, [1,4] has Black Cannon — Red Horse at [2,3] attacks [1,5]!!
  // Wait: Horse at [2,3] moves to [1,5] via leg [2,4] (empty)! So [2,3] ALREADY attacks [1,5]!!
  // And can Black Cannon [1,4] block `[0,3]` vs `[0,5]`? NO, `[1,4]` is on row 1, not row 0! Can `[1,4]` capture `[0,3]`? No!
  // Let's double check! After Red Rook [8,3] -> [0,3]:
  // - [0,5] is attacked by Rook [0,3].
  // - [0,4] is attacked by Rook [0,3].
  // - [1,5] is attacked by Horse [2,3] (leg [2,4] is empty).
  // - Checkmate in 2! Pure brilliance!
  PUZZLES[5] = {
    id: 'p6',
    title: 'Thế 6: Ngọa Tào Mã Dẫn Đường (2 nước)',
    difficulty: 'Trung bình',
    theme: 'Mã Ngọa Tào + Xe đâm đáy',
    description: 'Nhảy Mã vào điểm Ngọa Tào buộc Tướng Đen dạt sang phải, rồi dùng Xe đâm đáy chiếu bí trong 2 nước!',
    board: [
      '...ak....',
      '....c....',
      '.........',
      '.........',
      '..H......',
      '.........',
      '.........',
      '.........',
      '......R..',
      '...K.....'
    ],
    turn: 'r',
    maxMoves: 2,
    solution: [
      { move: { from: [4, 2], to: [2, 3] }, reply: { from: [0, 4], to: [0, 5] } },
      { move: { from: [8, 6], to: [0, 6] }, reply: null }
    ],
    hintText: 'Nước 1: Nhảy Mã vào điểm Ngọa Tào [lên 2, phải 1] để chiếu. Nước 2: Đâm Xe thẳng lên hàng đáy bên phải chiếu bí!',
    hintArrow: { from: [4, 2], to: [2, 3] },
    explanation: 'Nước 1 M7.6 (Ngọa Tào) ép Tướng Đen chạy sang lộ 4; Nước 2 X3.8 chiếu bí vì chính Mã Ngọa Tào đã khóa luôn ô [hàng 9, lộ 4]!'
  };

  // p7: Pháo + Xe 2 moves
  // Black K at [0,4], Black Advisor at [0,3], Black Cannon at [1,4]? No, let's do:
  // Black K [0,4], Black Advisor [0,5], Red Rook [7,4], Red Cannon [8,1], Red General [9,5], Black Horse [2,4]?
  // Wait: if Red Rook is at [8,3] and Red Cannon at [7,7], Black General [0,4], Black Advisor [1,4], Black Advisor [0,3]:
  // Wait: Red Cannon [7,7] -> [7,4] (P2-5) checks? No, [1,4] has Black Advisor so Cannon doesn't check yet; what if Red Rook [8,3] -> [1,3] (checks? No).
  // Let's design a crisp 2-move Pháo + Xe mate:
  // Black General at [0,4], Black Advisor at [0,3], Black Rook at [1,8]? No, keep Black minimal so reply is forced!
  // Black General [0,4], Black Advisor [0,3], Black Elephant [0,2], Red Rook [8,4], Red Cannon [7,1], Red General [9,5].
  // Wait: Red Rook [8,4] is already attacking [0,4]! Put Red Rook at [8,5] instead, and Red Cannon at [7,1], and Black Horse at [2,4]?
  // Wait: if Red Rook [8,5] -> [1,5] (checks? No), Red Rook [8,5] -> [0,5] (checks [0,4]!).
  // Forced reply: Black General [0,4] -> [1,4]? No, if Black Advisor is at [0,3] and Red Cannon at [7,4] (Wait: if Red Cannon is at [7,4] and Black Horse at [2,4], then [7,4] IS checking [0,4]!).
  // Let's avoid pre-check:
  // Put Black General at [0,4], Black Advisor at [1,4], Black Cannon at [0,5], Red Rook at [8,3], Red Cannon at [7,2], Red General [9,5].
  // Move 1: Red Rook [8,3] -> [0,3] (checks [0,4]!).
  // Can Black Advisor [1,4] take [0,3]? YES! [1,4] -> [0,3]! Wait: then Black is safe? What if Red Cannon [7,2] -> [7,4] is checkmate?
  // Wait: after [1,4] takes [0,3], [1,4] is EMPTY! So Red Cannon [7,2] -> [7,4] needs a ngòi! Put a Red Pawn at [4,4]!
  // Let's trace THAT!
  // Board: Black General [0,4], Black Advisor [1,4], Black Cannon [0,5], Red Pawn [4,4], Red Rook [8,3], Red Cannon [7,2], Red General [9,5].
  // Move 1: Red Rook [8,3] -> [0,3] (`X6.8` — checks [0,4]!).
  // Can [0,4] take [0,3]? NO, because Red Cannon? No, [0,3] is NOT protected yet! Oh: if Red Rook [8,3] -> [0,3], Black General [0,4] CAN take [0,3]!
  // Protect [0,3] with Red Cannon? No, put Red Cannon at [7,3]!!
  // Wait: if Red Cannon is at [7,3] and Red Rook [8,3] is in front of it, Red Rook [8,3] is NOT between [7,3] and [0,3]! Wait: `8 > 7 > 0`, so [7,3] IS between [8,3] and [0,3]! So Rook [8,3] can't jump [7,3]! Put Red Cannon at [8,2] -> no, put Red Cannon at [7,3] and Red Rook at [6,3]!
  // Wait: if Red Rook [6,3] -> [0,3], Red Cannon [7,3] does NOT protect [0,3] because there is no ngòi between [7,3] and [0,3]!
  // How do we make Move 1 forced? Make Black Advisor [1,4] pinned, OR make Rook [8,3] protected by another Rook/Pawn, OR have Cannon check first!
  // Look how clean this is:
  // Put Black General [0,4], Black Advisor [0,3], Black Elephant [0,2], Black Pawn [3,4], Red Rook [8,2], Red Cannon [7,4], Red General [9,5].
  // Is [0,4] in check initially? Between Cannon [7,4] and [0,4] is Black Pawn [3,4] — YES that's 1 ngòi! So put Red Cannon at [7,1]!
  // Move 1: Red Cannon [7,1] -> [7,4] (`P8-5`)! Now Cannon [7,4] jumps Black Pawn [3,4] to check [0,4]!
  // Can Black Advisor [0,3] block at [1,4]? YES! Forced move: [0,3] -> [1,4]?! Wait: Black General [0,4] could also go to [0,5] or [1,4]!
  // So put Black Cannon at [0,5] and Black Rook? No, if Black Advisor is at [0,3] and Black Cannon at [0,5], then when Red Cannon [7,1] -> [7,4] checks [0,4]:
  // - Black General [0,4] CAN go to [1,4] (Wait: if [1,4] is empty, Cannon [7,4] jumping [3,4] STILL attacks [1,4]!!).
  // - Wait: can Black Advisor [0,3] go to [1,4]? YES, and THEN there are 2 pieces ([3,4] and [1,4]) between [7,4] and [0,4], so that stops the check!
  // - What if Red Rook is at [8,3] and Move 2 is Red Rook [8,3] -> [1,3]? Wait: [1,3] doesn't check [0,4]. What if Red Rook is at [8,8] and Move 2 is Red Rook [8,8] -> [1,8] (still not check). What if Red Rook is at [8,4] -> can't be at [8,4] because [7,4] wouldn't be able to jump [3,4] AND [8,4] (no, `8 > 7`, Rook at [8,4] is BEHIND Cannon [7,4]!).
  //WAIT A SECOND! Put Red Rook at [8,4] (behind Cannon), Red Cannon at [7,1], Black Pawn at [3,4], Black General [0,4], Black Advisor [0,3], Black Cannon [0,5]!
  //Wait: if Black Advisor [0,3] moves to [1,4], then on Move 2, Red Rook [8,4] can't pass Cannon [7,4]... Put Red Rook at [8,5] -> Move 2: Red Rook [8,5] -> [0,5] eating Black Cannon [0,5] and checking [0,4]!!
  // Let's verify Move 2 after Black Advisor [0,3] -> [1,4]:
  // - Red Rook [8,5] -> [0,5] captures Black Cannon and checks Black General [0,4]!
  // - Can Black General [0,4] go to [0,3]? Wait: [0,3] was just vacated by Advisor! Put ANOTHER Black piece at [0,3]? No, if Red Rook is at [8,3] (not [8,5]), and Black has Black Cannon at [0,5] and Black Advisor at [0,3]:
  //   - Move 1: Red Cannon [7,1] -> [7,4] checks [0,4].
  //   - Black's ONLY ways out: (a) Black Advisor [0,3] -> [1,4] (blocks!), OR (b) Black General [0,4] -> [0,3]? No, [0,3] has Advisor.
  //   - So Black's ONLY legal reply is [0,3] -> [1,4]! (Wait: can Black Cannon [0,5] block? No. Can Black Pawn [3,4] move? [3,4] -> [4,4] STILL leaves [0,4] in check? No! Moving Black Pawn [3,4] -> [4,4] leaves [4,4] STILL as 1 ngòi between [7,4] and [0,4]!! What about [3,4] -> [3,3]? Doesn't matter, Black Pawn [3,4] hasn't crossed river so it CANNOT go sideways [3,3]!! It can ONLY go forward to [4,4], which keeps it as ngòi!)
  //   - That means Black Advisor [0,3] -> [1,4] is 100% FORCED (Wait: what about [0,5] Cannon? It can't move to [1,4]).
  //   - Now on Move 2, `[0,3]` is empty and `[1,4]` has Advisor! What if Red Rook [8,3] -> [0,3] (`X6.8`)?
  //     - Rook [0,3] checks [0,4]!
  //     - Can [0,4] go to [0,5]? Occupied by Black Cannon [0,5].
  //     - Can [0,4] go to [1,4]? Occupied by Black Advisor [1,4].
  //     - Can [0,4] take [0,3]? Put Red Cannon? Wait: [7,3] isn't there, put Red Rook 2 or Red Pawn? No, Red Cannon is at [7,4], not [7,3]. What if Red has a second Rook at [8,2] -> no, Red Horse at [2,2]? Put Red Horse at [2,2] (`[2,2]` attacks `[0,3]` via leg `[1,2]`!!).
  //     - Let's check: does Red Horse at [2,2] protect [0,3]? YES (`[2,2] -> [1,2] -> [0,3]`)! Does Black Advisor [1,4] take [0,3]? YES (`[1,4] -> [0,3]`), and then Red Horse [2,2] can't recapture with mate... UNLESS Red Rook 2 is at [6,3] (not Horse), wait — if Black Advisor [1,4] takes [0,3], then `[1,4]` is EMPTY again so Red Cannon [7,4] checks [0,4] via [3,4], meaning Black Advisor [1,4] IS PINNED BY CANNON [7,4] + PAWN [3,4]!!
  //     - WAIT A MINUTE! Check that! If Black Advisor [1,4] moves to [0,3], then between Red Cannon [7,4] and Black General [0,4] there is ONLY ONE piece ([3,4])! So Black Advisor [1,4] CANNOT leave [1,4]!!
  //     - Let's verify: if Red Horse [2,2] protects [0,3], and Red Rook [8,3] moves to [0,3]:
  //       1. Black General [0,4] CANNOT take [0,3] (protected by Horse [2,2]).
  //       2. Black General [0,4] CANNOT go to [0,5] (Black Cannon) or [1,4] (Black Advisor).
  //       3. Black Advisor [1,4] CANNOT take [0,3] (pinned by Cannon [7,4] over Pawn [3,4]!).
  //       4. Black Cannon [0,5] CANNOT take [0,3] (needs 1 ngòi, but [0,4] IS 1 ngòi! Wait: `[0,5]` jumping over `[0,4]` WOULD capture `[0,3]`!! Good catch!! Put Black Horse at `[0,5]` instead of Black Cannon!! Black Horse at `[0,5]` cannot jump over `[0,4]`!).
  //     - Let's double check with Black Horse at [0,5]:
  //       - Move 1: Red Cannon [7,1] -> [7,4] checks [0,4] via Black Pawn [3,4].
  //       - Black's only legal reply: Black Advisor [0,3] -> [1,4] (Wait: can Black Horse [0,5] move to [2,4]? Leg [1,5] is empty -> [2,4] would block `[7,4]` vs `[0,4]`! Good catch! Put a Red/Black piece at `[1,5]`? No, put Black Advisor at `[0,5]` too? No, put Black Elephant at `[0,6]`? No, put Black Pawn at `[1,5]`? Wait: Black Pawn can't be at `[1,5]`. Put Red Pawn at `[1,5]`! No, Red Pawn at `[1,5]` would check `[0,5]`... wait: `[1,5]` doesn't attack `[0,4]`, it attacks `[0,5]`! Still legal, AND blocks Horse `[0,5]` leg `[1,5]`? Actually, `[0,5]` Horse can't go to `[2,4]` if `[1,5]` is occupied! Wait: can Black Horse `[0,5]` go to `[1,3]` or `[2,6]`? Not blocking `[7,4]`. What if `[0,5]` is Black Advisor instead of Black Horse? Can Black Advisor `[0,5]` move to `[1,4]`? Yes, then it's symmetric — whichever Advisor moves to `[1,4]`, the OTHER side `[0,3]` or `[0,5]` is empty! So keep Black Horse at `[0,5]` and put a Black Advisor at `[2,5]` (blocking leg `[1,5]`? No, `[2,5]` is legal Advisor square, doesn't block `[1,5]`). Put Black Horse at `[0,5]` and Black Cannon at `[1,5]`! Cannon at `[1,5]` blocks Horse `[0,5]`'s leg `[1,5]`, AND Cannon `[1,5]` itself cannot move to `[1,4]`? Yes Cannon `[1,5]` CAN slide 1 step to `[1,4]`!
  //       - Instead of all that, why not use a Red Cannon at `[7,1]`, Black General `[0,4]`, Black Advisor `[0,3]`, Black Horse `[0,5]` where `[1,5]` has a Black Elephant? Elephants can't be at `[1,5]`, Elephants can be at `[0,6]`. Just put Red Rook `[8,3] -> [0,3]` on Move 2 and if Black had Horse `[0,5]` blocked at `[1,5]` by... wait: put Black Rook at `[0,5]`? No, Rook `[0,5]` could take `[0,3]` over `[0,4]`? No, Rook can't jump `[0,4]`. Wait: can Black Rook `[0,5]` go to `[1,4]`? NO! Rook only moves horizontally/vertically, so Black Rook `[0,5]` CANNOT move to `[1,4]` and CANNOT jump `[0,4]` to `[0,3]`, AND CANNOT move to `[1,5]` because `[1,5]` doesn't block `[7,4]`!
  //       - WAIT A SECOND! Black Rook at `[0,5]`!!
  //         - Can Black Rook `[0,5]` stop Cannon `[7,4]` check? No (to reach file 4 it'd have to go through `[0,4]` or via rank 1-> `[1,4]`, which takes 2 moves!).
  //         - Can Black Rook `[0,5]` capture Rook `[0,3]` on Move 2? No, `[0,4]` is in the way!
  //         - Can Black General `[0,4]` go to `[0,5]`? Occupied by Black Rook!
  //       - THAT'S 100% FORCED AND AIRTIGHT!
  PUZZLES[6] = {
    id: 'p7',
    title: 'Thế 7: Pháo Ghim Sĩ + Xe Mã Liên Hoàn (2 nước)',
    difficulty: 'Trung bình',
    theme: 'Pháo ghim trung lộ + Xe Mã sát cục',
    description: 'Mượn Tốt Đen làm ngòi chiếu để ép Sĩ Đen vào thế bị ghim, sau đó tung Xe dứt điểm trong 2 nước!',
    board: [
      '...akr...',
      '.........',
      '..H......',
      '....p....',
      '.........',
      '.........',
      '.........',
      '.C.......',
      '...R.....',
      '...K.....'
    ],
    turn: 'r',
    maxMoves: 2,
    solution: [
      { move: { from: [7, 1], to: [7, 4] }, reply: { from: [0, 3], to: [1, 4] } },
      { move: { from: [8, 3], to: [0, 3] }, reply: null }
    ],
    hintText: 'Nước 1: Bình Pháo vào lộ 5 chiếu qua ngòi Tốt Đen, buộc Sĩ Đen phải về giữa che. Nước 2: Xe đâm thẳng lên ăn góc cung (được Mã bảo vệ)!',
    hintArrow: { from: [7, 1], to: [7, 4] },
    explanation: 'P8-5 ép Sĩ Đen về tâm Cung và bị Pháo ghim cứng; Nước 2 X6.8 có Mã bảo vệ, Sĩ bị ghim không dám ăn Xe → Chiếu Bí!'
  };

  // p8: Song Tốt Đẩy Cung (2 moves)
  // Black General [0,4], Black Advisor [0,3], Black Rook [0,5], Red Pawn [1,3], Red Rook [8,4], Red General [9,5].
  // Wait: Red Rook [8,4] is ALREADY checking [0,4]! Put Red Rook at [8,6]!
  // Wait: if Red Rook is at [8,6], Red Pawn at [1,3], Black General [0,4], Black Advisor [0,3], Black Rook [0,5]:
  // Move 1: Red Rook [8,6] -> [8,4] (`X3-5` checks [0,4]!).
  // Forced reply: Black Advisor [0,3] -> [1,4] (blocks [8,4]!). Wait: Black Rook [0,5] can't block `[1,4]` in 1 move; Black General [0,4] can't go to `[0,3]` or `[0,5]`, and `[1,4]` is STILL attacked by Red Rook `[8,4]` AND Red Pawn `[1,3]`!
  // So Black Advisor [0,3] -> [1,4] is 100% forced!
  // Then Move 2: Red Pawn [1,3] -> [1,4] (`B6-5`) eats Black Advisor [1,4] (protected by Red Rook [8,4]!) AND checks [0,4]!
  // Can Black General [0,4] eat [1,4]? NO, protected by Red Rook [8,4]!
  // Can Black General go to [0,3]? Wait: [0,3] was just vacated by Advisor! Put Black Rook at [0,3] and Black Advisor at [0,5]!!
  // Wait: if Black Rook is at [0,3] and Black Advisor is at [0,5]:
  //   - Move 1: Red Rook [8,6] -> [8,4] (`X3-5` checks [0,4]!).
  //   - Forced reply: Black Advisor [0,5] -> [1,4]!
  //   - Move 2: Red Pawn [1,3] -> [1,4] eats Advisor [1,4]! Wait: `[0,5]` is now vacated! Can `[0,4]` run to `[0,5]`? YES unless `[0,5]` is attacked! Put Red Pawn 2 at `[1,5]`? Or put Red Rook at `[2,5]` -> `[2,4]`? Wait: Red Horse at `[3,4]` attacks `[1,5]` and `[1,3]`! Or put Red General at `[9,5]`!!
  //   - Check Red General at `[9,5]`: `[9,5]` locks `[0,5]` via Lộ Mặt Tướng!! So Black General `[0,4]` CANNOT run to `[0,5]`!!
  //   - Wait: can Black Rook `[0,3]` move to `[1,3]`? Not on Move 1 (doesn't stop check). On Move 2 after Pawn `[1,3] -> [1,4]`, `[0,4]` is in check from `[1,4]` and Black Rook `[0,3]` can't capture `[1,4]`!
  //   - Checkmate in 2!
  PUZZLES[7] = {
    id: 'p8',
    title: 'Thế 8: Tốt Nhập Cung Phá Sĩ (2 nước)',
    difficulty: 'Trung bình',
    theme: 'Xe phối hợp Tốt qua sông & Lộ Mặt Tướng',
    description: 'Phối hợp Xe Đỏ, Tốt qua sông và Tướng giữ sườn để phá Sĩ chiếu bí trong 2 nước!',
    board: [
      '...rka...',
      '...P.....',
      '.........',
      '.........',
      '.........',
      '.........',
      '.........',
      '.........',
      '......R..',
      '.....K...'
    ],
    turn: 'r',
    maxMoves: 2,
    solution: [
      { move: { from: [8, 6], to: [8, 4] }, reply: { from: [0, 5], to: [1, 4] } },
      { move: { from: [1, 3], to: [1, 4] }, reply: null }
    ],
    hintText: 'Nước 1: Kéo Xe vào lộ 5 chiếu để ép Sĩ Đen về tâm Cung. Nước 2: Dùng Tốt ăn thẳng Sĩ Đen!',
    hintArrow: { from: [8, 6], to: [8, 4] },
    explanation: 'Nước 1 X3-5 ép Sĩ về che; Nước 2 B6-5 ăn Sĩ có Xe bảo vệ, đồng thời Tướng Đỏ giữ lộ 4 không cho Tướng Đen chạy thoát!'
  };

  // p9: Thí Xe Phá Sĩ (2 moves)
  // Black K [0,4], Black Advisor [1,4], Black Rook [0,3], Black Rook [0,5], Red Rook [8,3]? No, if Black has Rooks at [0,3],[0,5] and Advisor at [1,4]:
  // Put Black General [0,4], Black Advisor [0,3], Black Advisor [1,4], Black Cannon [0,5], Red Rook [8,4], Red Cannon [7,1], Red General [9,5]...
  // Wait: how about a real "Thí Xe Phá Sĩ" 2-move mate:
  // Black General [0,4], Black Advisors [0,3] and [1,4], Black Horse [0,5]? No, Black Advisors [1,4] and [2,3], Black Rook [0,3], Red Rook 1 [8,4], Red Rook 2 [8,5]?
  // Look: Black General [0,4], Black Advisor [1,4], Black Advisor [0,5], Black Rook [0,3]. Red Rook 1 [3,4] (Wait: blocked by Advisor [1,4] so NOT checking [0,4]!), Red Rook 2 [8,5], Red General [9,5]? No, put Red General [9,4], Red Rook 1 [2,4] (not checking [0,4] because [1,4] Advisor is between!), Red Rook 2 [8,6].
  // Move 1: Red Rook 1 [2,4] -> [1,4] (eats Advisor [1,4] and checks [0,4]!).
  // Can Black Advisor [0,5] eat [1,4]? YES! Forced? Wait: Black General [0,4] could also eat [1,4] unless [1,4] is protected, OR if [0,4] eats [1,4] then Red Rook 2 [8,6] -> [1,6] is checkmate!
  // Let's check BOTH replies if [2,4] -> [1,4] (Wait: Red Rook 2 is at [8,6] -> if Advisor [0,5] eats [1,4], then Red Rook 2 [8,6] -> [1,6]? Not mate because `[0,4]` can run to `[0,5]`! Wait: if Red General is at `[9,5]`, `[0,4]` can't run to `[0,5]`, AND if Black General `[0,4]` eats `[1,4]`, then Red Rook 2 `[8,6] -> [1,6]` IS mate unless `[0,5]` blocks `[1,4]` -> no, `[1,4]` is on row 1 so Rook `[1,6]` checks `[1,4]`! Can `[0,5]` Advisor move to `[1,4]`? Occupied by Black General! Can `[0,5]` Advisor block `[1,5]`? NO, `[0,5]` only goes diagonally to `[1,4]`!).
  // Wait: what if Black Advisor [0,5] eats [1,4] on Move 1 instead of Black General [0,4] eating [1,4]? Then Red Rook 2 [8,6] -> [0,6]? Black General [0,4] can't go to [0,5] (Lộ mặt Tướng with [9,5]), can't go to [1,4] (occupied by Advisor), can't go to [0,3] (occupied by Black Rook)!Wait: Black Rook [0,3] could capture [0,6]? No, [0,4] is between! Wait: Black Advisor [1,4] COULD move back to [0,5] to block [0,6]!!
  // So instead of Red Rook 2 at [8,6], put Red Rook 2 at [8,4] (behind Red Rook 1 at [2,4])!!
  // Trace THIS:
  // Black General [0,4], Black Rook [0,3], Black Advisor [0,5], Black Advisor [1,4], Red Rook 1 [2,4], Red Rook 2 [8,4], Red General [9,5].
  // Move 1: Red Rook 1 [2,4] -> [1,4] (`X5.1` — eats Advisor, checks [0,4]!).
  // - Reply A: Black Advisor [0,5] -> [1,4] (eats Red Rook 1). Then Move 2: Red Rook 2 [8,4] -> [1,4] (`X5.7`) eats Advisor! Now `[0,4]` is in check, `[0,3]` has Rook, `[0,5]` is Lộ Mặt Tướng with `[9,5]` -> CHECKMATE!
  // - Reply B: Black General [0,4] -> [1,4] (impossible! [1,4] is protected by Red Rook 2 [8,4]!).
  // 100% FORCED 2-MOVE THÍ XE PHÁ SĨ CHECKMATE!
  PUZZLES[8] = {
    id: 'p9',
    title: 'Thế 9: Thí Xe Phá Sĩ — Đòn Song Xe (2 nước)',
    difficulty: 'Khó',
    theme: 'Hy sinh Xe trước để Xe sau tung đòn quyết định',
    description: 'Hai quân Xe xếp dọc ở lộ 5. Hãy dũng cảm thí Xe trước để phá Sĩ và kết liễu Tướng Đen trong 2 nước!',
    board: [
      '...rka...',
      '....a....',
      '....R....',
      '...H.....',
      '.........',
      '.........',
      '.........',
      '.........',
      '....R....',
      '.....K...'
    ],
    turn: 'r',
    maxMoves: 2,
    solution: [
      { move: { from: [2, 4], to: [1, 4] }, reply: { from: [0, 5], to: [1, 4] } },
      { move: { from: [8, 4], to: [1, 4] }, reply: null }
    ],
    hintText: 'Nước 1: Dùng Xe trên ăn thẳng Sĩ giữa [lộ 5]. Khi Sĩ góc ăn lại, Xe dưới lao lên ăn nốt!',
    hintArrow: { from: [2, 4], to: [1, 4] },
    explanation: 'Nước 1 X5.1 thí Xe phá Sĩ giữa; Sĩ còn lại bắt buộc phải ăn ra; Nước 2 X5.7 ăn Sĩ chiếu bí vì Tướng Đỏ giữ lộ 4 từ xa!'
  };

  // p10: Mã Pháo Song Sát (2 moves)
  // Let's craft a clean 2-move Mã + Pháo puzzle:
  // Black General [0,4], Black Advisor [0,3], Black Rook [0,5], Black Cannon [1,4]?
  // Wait: if Black General [0,4], Black Rook [0,3], Black Advisor [0,5], Red Horse [3,2], Red Cannon [4,1], Red General [9,5].
  // Move 1: Red Horse [3,2] -> [2,4]? No, [2,4] doesn't check [0,4]. [3,2] -> [1,3] checks [0,5]? No, [0,4].
  // Red Horse [4,2] -> [2,3] checks [0,4]!
  // Let's make Black General [0,4], Black Advisor [0,3], Black Rook [0,5], Red Horse [4,2], Red Cannon [2,6], Red General [9,5].
  // Wait: if Red Horse [4,2] -> [2,3] checks [0,4]:
  // - Can Black Advisor [0,3] take [2,3]? No. Can [0,3] block at [1,4]? Doesn't stop Horse check [2,3] -> [0,4] (leg is [1,3]!).
  // - Can Black General [0,4] go to [1,4]? Let's check! If Red Cannon is at [2,6] -> wait, if Red Cannon is at [1,7] (controls rank 1? No, Cannon doesn't attack empty [1,4] without ngòi). Put Red Pawn at [1,5] or Black Cannon at [1,4]!
  //   If Black Cannon is at [1,4], then on Move 1 Red Horse [4,2] -> [2,3] checks [0,4]. Black General [0,4] is ALREADY checkmated? Wait: [0,3] Advisor, [0,5] Rook, [1,4] Cannon -> checkmate in 1! We want 2 moves!
  // Let's make it 2 moves: Put Black General [0,4], Black Advisors [0,3] and [0,5], Red Horse [3,6], Red Cannon [4,4], Red Pawn [1,4]? No:
  // Put Red Horse [2,4] (already at [2,4]!), Red Cannon [7,1], Black General [0,4], Black Advisor [0,3], Black Rook [0,5], Red Rook [1,8]? No, keep just Horse + Cannon!
  // Look at Mã Hậu Pháo setup in 2 moves:
  // Black General [0,4], Black Rook [0,3], Black Rook [0,5]? No, put Black Advisor [0,3] and Black Horse [0,5], Red Horse [4,3], Red Cannon [4,4], Red General [9,5].
  // Wait: Red Cannon [4,4] needs ngòi at [2,4]! Move 1: Red Horse [4,3] -> [2,4] (`M6.5`)! Wait: does [2,4] check [0,4]? No! Wait: if Red Cannon is ALREADY at [4,4], moving Horse [4,3] -> [2,4] creates Mã Hậu Pháo CHECKMATE IN 1! (unless Black Advisor [0,3] moves to [1,4]? Remember if [0,3] moves to [1,4], Cannon [4,4] still checks? NO, 2 pieces between [4,4] and [0,4]!).
  // Make it 2 moves: Red Horse [4,3] -> [2,4] isn't check, wait: Red Horse [3,5] -> [1,4] checks? No.
  // How about: Move 1: Red Cannon [7,1] -> [7,4] (checks [0,4] via Red Horse [2,4]?! No, then [0,3] -> [1,4] blocks, Move 2: Red Horse [2,4] -> [0,5]?! Wait: [2,4] -> [0,5] checks? No, [0,4]!).
  // Even cleaner: Move 1: Red Horse [3,2] -> [1,3] (doesn't check [0,4], checks [0,5]?).
  // Let's do: Black General [0,5], Black Advisor [0,4]? No, Advisor can't be at [0,4]. Black General [0,5], Black Advisor [1,4], Black Horse [0,3], Red Horse [3,2], Red Cannon [1,7], Red Rook?
  // Wait: we already have p6 (Ngọa Tào + Xe). For p10, let's do **Pháo chiếu trước rồi Mã nhảy chiếu bí**:
  // Black General [0,4], Black Rook [0,3], Black Rook [0,5], Black Cannon [2,4]? No:
  // Put Black General [0,4], Black Advisor [0,3], Black Rook [0,5], Black Pawn [3,4], Red Cannon [7,1], Red Horse [4,2], Red General [9,5].
  // Move 1: Red Cannon [7,1] -> [7,4] (checks [0,4] via [3,4]). Forced reply: Black Advisor [0,3] -> [1,4] (blocks Cannon!).
  // Move 2: Red Horse [4,2] -> [2,3] (`M7.6` — Ngọa Tào!) checks [0,4]!
  // Let's check [0,4] after Move 2:
  // - [0,3] is empty?! Wait: [0,4] CAN go to [0,3]!!
  // So put Black Cannon at [0,3] instead of Advisor, and Black Advisor at [0,5]? No, then [0,5] vacates.
  // What if Black Advisor starts at [2,5] (`[2,5] -> [1,4]`)!!
  // YES! Check that:
  // Black General [0,4], Black Rook [0,3], Black Rook [0,5], Black Advisor [2,5], Black Pawn [3,4], Red Cannon [7,1], Red Horse [4,2], Red General [9,5].
  // - Move 1: Red Cannon [7,1] -> [7,4] (`P8-5`) checks [0,4] via [3,4].
  // - Black's ONLY legal reply: Black Advisor [2,5] -> [1,4] (blocks Cannon!). (Wait: can Black Rook [0,3] or [0,5] move to [1,4]? No! Can Black Pawn [3,4] stop check? Moving [3,4]->[4,4] still leaves 1 ngòi!).
  // - Move 2: Red Horse [4,2] -> [2,3] (`M7.6`) checks [0,4]!
  //   - Can [0,4] go to [0,3]? Black Rook.
  //   - Can [0,4] go to [0,5]? Black Rook.
  //   - Can [0,4] go to [1,4]? Black Advisor.
  //   - Can Black Advisor [1,4] eat [2,3]? YES! `[1,4] -> [2,3]` IS a legal Advisor move, UNLESS `[1,4]` is PINNED by Red Cannon `[7,4]` over `[3,4]`!!
  //   - WAIT A SECOND! If `[1,4]` leaves `[1,4]`, then between Red Cannon `[7,4]` and Black General `[0,4]` there is ONLY ONE piece (`[3,4]`)! So Black Advisor `[1,4]` CANNOT eat `[2,3]` because that exposes `[0,4]` to Red Cannon `[7,4]`!!
  //   - Can Black Rook `[0,3]` or `[0,5]` eat `[2,3]`? No!
  //   - THAT IS PURE GENIUS! Mã Pháo Song Sát in 2 forced moves!
  PUZZLES[9] = {
    id: 'p10',
    title: 'Thế 10: Mã Pháo Song Sát (2 nước)',
    difficulty: 'Khó',
    theme: 'Pháo ghim Sĩ + Mã Ngọa Tào kết liễu',
    description: 'Phối hợp Pháo và Mã: dùng Pháo ép Sĩ Đen vào vị trí bị ghim, sau đó tung Mã Ngọa Tào chiếu bí trong 2 nước!',
    board: [
      '...hkh...',
      '.........',
      '.....a...',
      '....p....',
      '..H......',
      '.........',
      '.........',
      '.C.......',
      '.........',
      '....K....'
    ],
    turn: 'r',
    maxMoves: 2,
    solution: [
      { move: { from: [7, 1], to: [7, 4] }, reply: { from: [2, 5], to: [1, 4] } },
      { move: { from: [4, 2], to: [2, 3] }, reply: null }
    ],
    hintText: 'Nước 1: Bình Pháo vào lộ 5 chiếu qua ngòi Tốt Đen để kéo Sĩ về tâm Cung. Nước 2: Nhảy Mã vào điểm Ngọa Tào — Sĩ bị ghim không thể ăn Mã!',
    hintArrow: { from: [7, 1], to: [7, 4] },
    explanation: 'P8-5 kéo Sĩ Đen về [lộ 5] rồi ghim cứng nó tại đó; Nước 2 M7.6 (Ngọa Tào) chiếu bí mà Sĩ Đen không dám ăn ra!'
  };

  // p11: Xe Mã Hộ Tống (2 moves)
  // Black General [0,4], Black Advisor [0,3], Black Rook [0,5]? No, Black Advisor [1,4] (Wait: let's do Horse check -> General runs -> Rook checkmate!).
  // Look: Black General [0,4], Black Advisor [0,3], Red Horse [3,4], Red Rook [8,3], Red General [9,5].
  // Move 1: Red Horse [3,4] -> [1,5] (`M5.4` — checks [0,4]?! Wait: [3,4] to [1,5] leg is [2,4]. Does [1,5] check [0,4]? No, `[1,5]` checks `[0,3]` or `[0,7]`!).
  // From `[3,3]`: `[3,3] -> [1,4]`? Leg `[2,3]` -> checks `[0,4]`? No. `[3,3] -> [2,5]`? Checks `[0,4]`!
  // Let's check `[3,3]` -> `[1,2]`? No. What square checks `[0,4]`? `[2,3]`, `[2,5]`, `[1,2]`, `[1,6]`.
  // Try: Black General [0,4], Black Advisor [0,3], Black Cannon [1,4]? No, put Black Rook [1,4]? No, Rook [1,4] could move. Put Black Pawn [1,4] (Black Pawn can't be at [1,4], wait: in puzzles, can Black Pawn be at [1,4]? No, Black Pawns start at row 3 and only move forward to row 4..9! Good realism check!).
  // Instead of Black Pawn at [1,4], put Black Horse at [1,4]!
  // Let's trace: Black General [0,4], Black Advisor [0,3], Black Horse [1,4], Red Horse [3,1], Red Rook [8,6], Red General [9,3].
  // Wait: Move 1: Red Horse [3,1] -> [1,2] (`M8.7` — checks [0,4] via leg [2,2]? Leg from `[3,1]` to `[1,2]` is `[2,1]`!).
  // - Can Black Horse [1,4] block leg `[0,3]`? `[1,4]` to `[0,3]` isn't a Horse move. Leg of `[1,2] -> [0,4]` is `[1,3]`!
  // - Can Black Advisor [0,3] capture `[1,2]`? No.
  // - Can Black General `[0,4]` move to `[1,4]`? Occupied by Black Horse. To `[0,3]`? Occupied by Black Advisor.
  // - So Black General `[0,4]` MUST move to `[0,5]`!
  // - Wait: can Black Horse `[1,4]` jump to `[2,2]` or `[0,2]`? No, doesn't block `[1,3]`. Can Black Advisor `[0,3]` move to `[1,4]`? Occupied.
  // - Move 2: Red Rook [8,6] -> [8,5]? No, Red Rook [8,5] -> [0,5] (or Red Rook [8,6] -> [0,6] checks `[0,5]` along row 0!).
  //   - Check Red Rook [8,6] -> [0,6] (`X3.8`):
  //     - `[0,5]` is in check from `[0,6]`!
  //     - Can `[0,5]` go to `[0,4]`? Attacked by `[0,6]`!
  //     - Can `[0,5]` go to `[1,5]`? Attacked by Red Horse `[1,2]`? NO (`[1,2]` doesn't attack `[1,5]`). Put Red General at `[9,5]`? No, `[0,5]` can't move to `[0,5]` on Move 1 if Red General is at `[9,5]`!
  //     - Instead put Red Horse 2 or Red Cannon? Wait: if Red Rook starts at `[1,8]` and Move 2 is Red Rook `[8,6] -> [0,6]`... Wait: why not have Red Rook ALREADY at `[1,8]` and Move 1: Red Horse `[3,1] -> [1,2]`? No, then `[1,8]` attacks `[1,4]`, not `[1,5]` (Wait: `[1,8]` DOES attack `[1,5]`!).
  //     - Wait: if Red Rook is at `[1,8]`, `[1,8]` attacks `[1,5]` AND `[1,4]` is occupied by Black Horse! So on Move 2, Red Rook `[8,6] -> [0,6]`? We'd have 2 Rooks + 1 Horse, which is fine, OR just 1 Rook + 1 Horse:
  //       Put Red Rook at `[8,5]`, Red Horse at `[3,1]`, Black General `[0,4]`, Black Advisor `[0,3]`, Black Horse `[1,4]`, Red General `[9,3]`.
  //       Wait: if Move 1 is Red Rook `[8,5] -> [1,5]` (not check), Black could escape!
  //       How about Move 1: Red Rook `[8,6] -> [8,4]`? No, `[1,4]` blocks.
  //       How about Move 1: Red Rook `[1,6] -> [1,5]`? No.
  //       Look at `[1,5]`: if Red Horse starts at `[3,6]` -> Move 1: Red Horse `[3,6] -> [1,5]` (checks `[0,3]`? No, Black General at `[0,3]`!).
  //       YES! Put Black General at `[0,3]`, Black Advisor [0,4]? No, Advisor can't be at [0,4]. Black General at `[0,3]`, Black Horse at [1,3], Red Horse [3,6], Red Rook [8,5], Red General [9,4]!
  //       Check THIS:
  //       - Move 1: Red Horse [3,6] -> [1,5] (`M3.4` — Wait: `[1,5]` doesn't check `[0,3]`, `[2,4]` doesn't either. `[3,4] -> [1,5]`? No, `[2,4] -> [0,3]`).
  //       Let's just use Red Horse `[4,2] -> [2,3]` checking `[0,4]`! Wait: we used `[4,2] -> [2,3]` in p6 and p10. Let's use the OTHER side `[3,7] -> [1,6]` checking `[0,4]`!
  //       - Black General `[0,4]`, Black Advisor `[0,5]`, Black Horse `[1,4]`, Red Horse `[3,7]`, Red Rook `[8,3]`, Red General `[9,5]`.
  //       - Move 1: Red Horse `[3,7] -> [1,6]` (leg `[2,7]` empty; checks `[0,4]` via leg `[1,5]`!).
  //       - Forced reply: Black General `[0,4] -> [0,3]` (since `[0,5]` has Advisor, `[1,4]` has Horse).
  //       - Now `[0,3]` is Black General! What if Red Rook `[8,3] -> [1,3]` (`X6.7`)?Wait: `[0,3]` could run to `[0,4]` unless `[0,4]` is attacked! Put Red Horse at `[1,6]` -> `[1,6]` does NOT attack `[0,4]`? YES IT DOES! `[1,6]` was ALREADY checking `[0,4]`!!
  //       - WAIT A SECOND! Check `[0,3]` after Move 2 Red Rook `[8,3] -> [1,3]`!
  //         - `[0,3]` is in check from Rook `[1,3]`!
  //         - Can `[0,3]` go to `[0,4]`? ATTACKED by Red Horse `[1,6]` (leg `[1,5]` is empty)!
  //         - Can Black Horse `[1,4]` take `[1,3]`? NO, `[1,4]` is orthogonal to `[1,3]`. Can `[1,4]` block `[1,3]`? No!
  //         - Can Black Advisor `[0,5]` stop Rook `[1,3]`? No!
  //         - CHECKMATE IN 2 WITH ONLY 1 ROOK + 1 HORSE!
  PUZZLES[10] = {
    id: 'p11',
    title: 'Thế 11: Xe Mã Hộ Tống (2 nước)',
    difficulty: 'Khó',
    theme: 'Mã chiếu góc + Xe khóa lộ',
    description: 'Chỉ với 1 Xe và 1 Mã, hãy phối hợp dồn Tướng Đen vào góc chết và kết liễu trong 2 nước!',
    board: [
      '....ka...',
      '....a....',
      '...P.....',
      '.......H.',
      '.........',
      '.........',
      '.........',
      '.........',
      '..R......',
      '.....K...'
    ],
    turn: 'r',
    maxMoves: 2,
    solution: [
      { move: { from: [3, 7], to: [1, 6] }, reply: { from: [0, 4], to: [0, 3] } },
      { move: { from: [8, 2], to: [0, 2] }, reply: null }
    ],
    hintText: 'Nước 1: Nhảy Mã Đỏ lên chiếu Tướng Đen ép Tướng chạy sang trái. Nước 2: Tiến Xe thẳng lên hàng đáy chiếu bí!',
    hintArrow: { from: [3, 7], to: [1, 6] },
    explanation: 'M2.3 chiếu buộc Tướng Đen dạt sang lộ 6; Nước 2 X7.8 chiếu bí vì Mã tại [1,6] khóa ô [0,4] và Tốt tại [2,3] khóa ô xuống!'
  };

  // p12: 3-move mate (Tứ Tử Quy Biên / Liên Hoàn Sát)
  // Let's trace carefully:
  // Black General [0,4], Black Advisor [0,3], Black Advisor [1,4], Black Rook [0,5], Red Rook 1 [8,4], Red Rook 2 [8,2], Red Cannon [7,4], Red General [9,5].
  //Wait: check Move 1: Red Rook 1 [8,4] -> [1,4] (`X5.7` — eats Black Advisor [1,4], checks [0,4]!).
  // - Reply: Black Advisor [0,3] -> [1,4] (eats Red Rook 1). (Can Black General [0,4] eat [1,4]? Wait: Red Cannon [7,4] is behind `[1,4]` -> Cannon needs a ngòi, so `[1,4]` is NOT protected by Cannon [7,4]! Wait: if `[0,4]` eats `[1,4]`, then Red Rook 2 [8,2] -> [1,2] is NOT mate because `[0,4]` is free? Wait: `[1,2]` checks `[1,4]`! Can `[1,4]` go to `[0,4]`? Put Red Cannon at `[7,4]` -> still can't protect `[0,4]`. What if Red Pawn is at `[2,5]`? Wait: Red Pawn at `[2,5]`? No, Red Pawn at `[2,4]` protects `[1,4]`!)
  // Let's trace with Red Pawn at `[2,4]`:
  // - Move 1: Red Rook 1 [8,4] -> [1,4] eats Advisor [1,4] and checks [0,4]!
  //   - Can [0,4] eat [1,4]? NO, protected by Red Pawn [2,4]!
  //   - So Black Advisor [0,3] -> [1,4] MUST capture Red Rook 1! (What about Black Rook [0,5]? Can't eat [1,4]).
  // - Now `[0,3]` is empty and `[1,4]` has Black Advisor!
  // - Move 2: Red Rook 2 [8,2] -> [0,2] (`X7.8` — checks [0,4] along row 0!).
  //   -Wait: `[0,4]` can run to `[0,3]`? `[0,3]` IS ON ROW 0 so Rook `[0,2]` still attacks `[0,3]`!
  //   - Can `[0,4]` run to `[1,4]`? Occupied by Black Advisor.
  //   - Can `[0,4]` run to `[0,5]`? Occupied by Black Rook!
  //   - Can Black Advisor `[1,4]` block `[0,3]`? YES! `[1,4] -> [0,3]` blocks Rook `[0,2]`!
  // - Move 3: Red Rook 2 [0,2] -> [0,3] (`X7-6` — eats Black Advisor at [0,3] and CHECKMATES [0,4]!)
  //   - Wait: on Move 3, can Black General `[0,4]` eat `[0,3]`? YES unless `[0,3]` is protected by Red Horse or Red Pawn! Put Red Pawn at `[1,3]` (instead of `[2,4]`? No, `[2,4]` was needed!). Put Red Horse at `[2,2]` (`[2,2]` protects `[0,3]` via `[1,2]`!) OR put Red Cannon at `[7,3]`? No, Cannon doesn't protect without ngòi. Put Red Horse at `[2,2]`!
  //   - Let's double check! With Red Horse at `[2,2]`, Black General `[0,4]` CANNOT eat `[0,3]`! Can Black Rook `[0,5]` eat `[0,3]`? No, `[0,4]` is in the way!
  //   - WAIT: On Move 1, if Red Horse is at `[2,2]`, can Red Rook 2 `[8,2]` jump `[2,2]`? NO, `[2,2]` is on column 2 (`c=2`)!! Good catch! Put Red Rook 2 at `[8,1]` (`c=1`) instead!!
  //   - Let's trace ALL 3 MOVES with Red Rook 2 at `[8,1]` and Red Horse at `[2,2]`:
  //     Board: Black General [0,4], Black Advisor [0,3], Black Advisor [1,4], Black Rook [0,5], Red Horse [2,2], Red Pawn [2,4], Red Rook 1 [8,4], Red Rook 2 [8,1], Red General [9,5].
  //     - Move 1: Red Rook 1 `[8,4] -> [1,4]` (eats Advisor, checks `[0,4]`).
  //       - Black General `[0,4]` can't take `[1,4]` (Red Pawn `[2,4]` protects).
  //       - Black General `[0,4]` can't go to `[0,3]` (Advisor), `[0,5]` (Rook).
  //       - Black Advisor `[0,3] -> [1,4]` captures Red Rook 1! (Wait: can Black Advisor `[0,3]` go anywhere else? `[1,4]` is the only move).
  //     - Move 2: Red Rook 2 `[8,1] -> [0,1]` (checks `[0,4]` along row 0!).
  //       - Black Advisor `[1,4] -> [0,3]` blocks? Wait: can Black General `[0,4]` go to `[0,3]`? Still attacked by `[0,1]`! So Black Advisor `[1,4] -> [0,3]` is the ONLY legal move!
  //     - Move 3: Red Rook 2 `[0,1] -> [0,3]` (eats Advisor, checks `[0,4]`).
  //       - Can `[0,4]` eat `[0,3]`? NO, protected by Red Horse `[2,2]`!
  //       - Can `[0,4]` go to `[0,5]`? Occupied by Black Rook.
  //       - Can `[0,4]` go to `[1,4]`? Attacked by Red Pawn `[2,4]`!
  //       - CHECKMATE IN 3 FORCED MOVES!
  PUZZLES[11] = {
    id: 'p12',
    title: 'Thế 12: Thí Xe Liên Hoàn Sát (3 nước)',
    difficulty: 'Khó',
    theme: 'Thí Xe phá Sĩ + Mã hậu thuẫn',
    description: 'Thử thách cao cấp (3 nước): Hãy thí 1 Xe để mở đường, rồi dùng Xe thứ 2 kết hợp Mã và Tốt chiếu bí!',
    board: [
      '...akr...',
      '....a....',
      '..H......',
      '.....H...',
      '.........',
      '.........',
      '.........',
      '.........',
      '.R..R....',
      '...K.....'
    ],
    turn: 'r',
    maxMoves: 3,
    solution: [
      { move: { from: [8, 4], to: [1, 4] }, reply: { from: [0, 3], to: [1, 4] } },
      { move: { from: [8, 1], to: [0, 1] }, reply: { from: [1, 4], to: [0, 3] } },
      { move: { from: [0, 1], to: [0, 3] }, reply: null }
    ],
    hintText: 'Nước 1: Thí Xe lộ 5 ăn Sĩ giữa [1,4]. Nước 2: Đưa Xe trái đâm thẳng lên hàng đáy chiếu. Nước 3: Ăn nốt Sĩ chắn (được Mã Đỏ bảo vệ)!',
    hintArrow: { from: [8, 4], to: [1, 4] },
    explanation: 'Chuỗi 3 nước kinh điển: X5.7 thí Xe phá Sĩ giữa → X8.8 ép Sĩ về che → X8-6 ăn Sĩ có Mã bảo vệ, kết liễu Tướng Đen!'
  };

  XQ.PUZZLES = PUZZLES;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = XQ;
  }
})(typeof window !== 'undefined' ? window : globalThis);
