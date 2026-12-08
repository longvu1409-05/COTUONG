(function (root) {
  'use strict';

  var XQ = root.XQ = root.XQ || {};

  var OPENINGS = [
    {
      id: 'phao-dau-binh-phong-ma',
      name: 'Pháo Đầu đối Bình Phong Mã',
      hanzi: '中炮對屏風馬',
      difficulty: 'Cơ bản · Kinh điển',
      style: 'Công thủ toàn diện — Thế trận phổ biến nhất lịch sử Cờ Tướng',
      overview: 'Đỏ đóng Pháo Đầu công phá trực diện trung lộ; Đen nhảy song Mã vào trong (lộ 3 và lộ 7) tạo thành bức bình phong vững chắc bảo vệ Tốt đầu.',
      pros: 'Thế trận cân bằng, giàu biến hóa từ trung cuộc sang tàn cuộc, dễ học cho người mới.',
      cons: 'Nếu Đỏ thiếu kiên nhẫn tấn công vội vàng sẽ dễ bị Đen phản đòn từ cánh.',
      moves: [
        { from: [7, 7], to: [7, 4], comment: 'Đỏ đóng Pháo Đầu (P2-5) — nước khai cuộc chủ công kinh điển nhắm thẳng trung lộ.' },
        { from: [0, 7], to: [2, 6], comment: 'Đen nhảy Mã phải vào trong (M8.7) giữ Tốt đầu và chuẩn bị hình thành Bình Phong Mã.' },
        { from: [9, 7], to: [7, 6], comment: 'Đỏ nhảy Mã phải lên lộ 3 (M2.3), vừa bảo vệ Tốt giữa vừa mở đường xuất Xe phải.' },
        { from: [3, 6], to: [4, 6], comment: 'Đen đẩy Tốt 7 (B7.1) để thông đường cho Mã 7 phát triển và kiềm chế cánh phải của Đỏ.' },
        { from: [9, 8], to: [9, 7], comment: 'Đỏ xuất Xe phải ra lộ 2 (X1-2 — Trực Xe), sẵn sàng tiến lên áp sát tuyến sông.' },
        { from: [0, 8], to: [0, 7], comment: 'Đen xuất Xe lộ 9 bình 8 (X9-8) đối đầu trực tiếp với Xe Đỏ.' },
        { from: [6, 6], to: [5, 6], comment: 'Đỏ đẩy Tốt 3 (B3.1) hoặc Tốt 7 (B7.1) thông lộ cho Mã và tạo tiền đề đấu Tốt.' },
        { from: [0, 1], to: [2, 2], comment: 'Đen nhảy nốt Mã trái vào lộ 3 (M2.3) — hoàn tất trận hình Bình Phong Mã vững như bàn thạch!' }
      ]
    },
    {
      id: 'phao-dau-thuan-phao',
      name: 'Pháo Đầu đối Thuận Pháo',
      hanzi: '中炮對順炮',
      difficulty: 'Trung bình · Đối công',
      style: 'Đôi công rực lửa — Ai ra đòn nhanh và chính xác hơn sẽ thắng',
      overview: 'Cả hai bên cùng đóng Pháo Đầu về cùng một phía, tạo nên thế đối công trực diện cực kỳ quyết liệt ngay từ những nước đầu tiên.',
      pros: 'Phát triển Xe rất nhanh, nhiều đòn phối hợp Xe-Pháo-Mã mãn nhãn.',
      cons: 'Trung lộ trống trải, chỉ một sai lầm nhỏ có thể dẫn tới thua nhanh.',
      moves: [
        { from: [7, 7], to: [7, 4], comment: 'Đỏ đóng Pháo Đầu bên phải (P2-5) phát động tấn công.' },
        { from: [2, 7], to: [2, 4], comment: 'Đen cũng đóng Pháo Đầu cùng cánh (P8-5) — hình thành thế Thuận Pháo đối công!' },
        { from: [9, 7], to: [7, 6], comment: 'Đỏ nhảy Mã phải bảo vệ Tốt trung tâm và mở đường xuất Trực Xe.' },
        { from: [0, 7], to: [2, 6], comment: 'Đen nhảy Mã cùng bên đối ứng (M8.7).' },
        { from: [9, 8], to: [9, 7], comment: 'Đỏ ra Trực Xe cánh phải (X1-2) tranh đoạt tuyến đường mở.' },
        { from: [0, 8], to: [1, 8], comment: 'Đen lên Hoành Xe (X9.1) để chuẩn bị bình sang các lộ yếu của Đỏ.' },
        { from: [9, 1], to: [7, 2], comment: 'Đỏ lên nốt Mã trái (M8.7) giữ chặt trung lộ và hoàn tất bộ đôi Mã.' },
        { from: [0, 1], to: [2, 2], comment: 'Đen nhảy Mã trái (M2.3) — hai bên chuẩn bị bước vào giai đoạn trung cuộc xô xát!' }
      ]
    },
    {
      id: 'phao-dau-nghich-phao',
      name: 'Pháo Đầu đối Nghịch Pháo',
      hanzi: '中炮對列炮',
      difficulty: 'Trung bình · Biến hóa',
      style: 'Tấn công chéo cánh — Phá vỡ sự đối xứng của Thuận Pháo',
      overview: 'Đỏ đóng Pháo Đầu cánh phải (lộ 2), Đen đóng Pháo Đầu cánh đối diện (lộ 2 của Đen), khiến hai bên tấn công vào hai cánh khác nhau.',
      pros: 'Tạo cục diện phức tạp, buộc cả hai phải tính toán kỹ khi điều Xe qua sông.',
      cons: 'Cánh yếu thiếu quân bảo vệ dễ bị Pháo-Xe đối phương đánh úp.',
      moves: [
        { from: [7, 7], to: [7, 4], comment: 'Đỏ mở cờ bằng Pháo Đầu (P2-5).' },
        { from: [2, 1], to: [2, 4], comment: 'Đen đóng Pháo Đầu phía đối diện (P2-5) — hình thành thế Nghịch Pháo (Liệt Pháo)!' },
        { from: [9, 7], to: [7, 6], comment: 'Đỏ nhảy Mã phải giữ Tốt đầu.' },
        { from: [0, 1], to: [2, 2], comment: 'Đen nhảy Mã trái để mở đường xuất Xe cánh này.' },
        { from: [9, 8], to: [9, 7], comment: 'Đỏ xuất Trực Xe (X1-2) chiếm lộ 2 thông thoáng.' },
        { from: [0, 7], to: [2, 6], comment: 'Đen nhảy nốt Mã còn lại (M8.7) giữ vững thế trận.' },
        { from: [7, 7], to: [7, 7], comment: '' }, // Will remove dummy move below — wait let's write real move!
        { from: [9, 1], to: [7, 2], comment: 'Đỏ lên Mã trái (M8.7) phát triển đều cả hai cánh.' },
        { from: [0, 0], to: [0, 1], comment: 'Đen xuất Xe (X1-2) sẵn sàng phản công.' }
      ]
    },
    {
      id: 'tien-nhan-chi-lo',
      name: 'Tiên Nhân Chỉ Lộ',
      hanzi: '仙人指路',
      difficulty: 'Cơ bản · Linh hoạt',
      style: 'Thăm dò đối thủ — Nước đi mềm dẻo của các đại sư hiện đại',
      overview: 'Đỏ đẩy Tốt 3 hoặc Tốt 7 tiến 1 bước để mở đường cho Mã và Tượng, đồng thời quan sát phản ứng của Đen trước khi quyết định hướng công.',
      pros: 'Rất linh hoạt, có thể chuyển sang Pháo Đầu, Phi Tượng hoặc Khởi Mã tùy ý.',
      cons: 'Nhịp độ tấn công ban đầu chậm hơn Pháo Đầu một nhịp.',
      moves: [
        { from: [6, 2], to: [5, 2], comment: 'Đỏ đi Tốt 7 tiến 1 (B7.1) — chiêu Tiên Nhân Chỉ Lộ kinh điển để thăm dò.' },
        { from: [2, 7], to: [2, 4], comment: 'Đen phản kích bằng Tốt Để Pháo (P8-5? Khoan: Đen đóng Pháo vào lộ 5 đối đầu Tốt 7 -> Tạo thế Tốt Để Pháo).' },
        { from: [9, 6], to: [7, 4], comment: 'Đỏ phi Tượng phải lên trung tâm (T3.5) củng cố vững chắc hàng phòng ngự.' },
        { from: [0, 7], to: [2, 6], comment: 'Đen phát triển Mã lộ 8 tiến 7 (M8.7) giữ Tốt đầu.' },
        { from: [9, 1], to: [7, 2], comment: 'Đỏ nhảy Mã trái lên bảo vệ Tốt 7 (M8.7).' },
        { from: [0, 1], to: [2, 2], comment: 'Đen lên nốt Mã còn lại (M2.3) tạo thế trận cân bằng.' }
      ]
    },
    {
      id: 'phi-tuong-cuoc',
      name: 'Phi Tượng Cuộc',
      hanzi: '飛相局',
      difficulty: 'Cơ bản · Phòng thủ phản công',
      style: 'Vững chắc như núi — Kiên cố trung lộ, chờ sơ hở phản công',
      overview: 'Đỏ lên Tượng trung tâm ngay từ nước đầu tiên, bảo vệ vững chắc Tốt đầu và làm giảm uy lực đòn Pháo Đầu của Đen.',
      pros: 'An toàn cao, ít rơi vào bẫy khai cuộc, phù hợp người thích đánh chắc chắn.',
      cons: 'Ít tạo sức ép tức thì lên đối thủ.',
      moves: [
        { from: [9, 6], to: [7, 4], comment: 'Đỏ đi T3.5 (Phi Tượng Cuộc) củng cố trung lộ ngay từ nước đầu.' },
        { from: [2, 1], to: [2, 4], comment: 'Đen dùng Pháo Đầu (P2-5) hoặc Tả Trung Pháo gây áp lực.' },
        { from: [9, 7], to: [7, 6], comment: 'Đỏ nhảy Mã (M2.3) mở đường xuất Xe phải.' },
        { from: [0, 1], to: [2, 2], comment: 'Đen lên Mã (M2.3) phát triển quân chủ lực.' },
        { from: [7, 1], to: [7, 3], comment: 'Đỏ bình Pháo lộ 7 (P8-6 — Sĩ Giác Pháo) bảo vệ Tốt và kết nối hai cánh.' },
        { from: [0, 0], to: [0, 1], comment: 'Đen xuất Xe (X1-2) hoàn thành thế khai cuộc chuẩn.' }
      ]
    },
    {
      id: 'khoi-ma-cuoc',
      name: 'Khởi Mã Cuộc',
      hanzi: '起馬局',
      difficulty: 'Cơ bản · Đắc lực',
      style: 'Chậm mà chắc — Giấu ý đồ, linh hoạt biến hóa',
      overview: 'Đỏ nhảy Mã trong ngay nước đầu tiên, giữ bí mật vị trí đặt Pháo và mở đường xuất Xe sớm.',
      pros: 'Kiểm soát trung tâm tự nhiên, tránh được nhiều biến cố lý thuyết nặng nề của Pháo Đầu.',
      cons: 'Không ngăn được đối phương đóng Pháo Đầu phản công.',
      moves: [
        { from: [9, 7], to: [7, 6], comment: 'Đỏ đi M2.3 (Khởi Mã Cuộc) phát triển quân cơ động đầu tiên.' },
        { from: [3, 6], to: [4, 6], comment: 'Đen tiến Tốt 7 (B7.1) hạn chế bước nhảy của Mã Đỏ.' },
        { from: [7, 1], to: [7, 4], comment: 'Đỏ lúc này mới đóng Tả Trung Pháo (P8-5) để phát động tấn công trung lộ.' },
        { from: [0, 7], to: [2, 6], comment: 'Đen nhảy Mã (M8.7) giữ Tốt đầu.' },
        { from: [9, 8], to: [9, 7], comment: 'Đỏ xuất Trực Xe (X1-2) sẵn sàng tiến lên tuyến hà.' },
        { from: [0, 8], to: [0, 7], comment: 'Đen đối Xe (X9-8) giữ thế cân bằng.' }
      ]
    }
  ];

  // Clean out the empty placeholder in Nghịch Pháo
  OPENINGS[2].moves = OPENINGS[2].moves.filter(function (m) {
    return !(m.from[0] === m.to[0] && m.from[1] === m.to[1]);
  });

  XQ.OPENINGS = OPENINGS;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = XQ;
  }
})(typeof window !== 'undefined' ? window : globalThis);
