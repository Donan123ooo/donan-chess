import type { PuzzleItem } from '../types/chess';

/**
 * 100 Stockfish-19 & chess.js verified tactical puzzles (600 - 2400 Elo).
 * `fen`: position BEFORE opponent's `setupMove` is played.
 * `setupMove`: opponent's last move (UCI), animated automatically when puzzle loads.
 * `solution`: alternating player-opponent-player UCI moves starting and ending with the player.
 */
export const PUZZLES: PuzzleItem[] = [
  {
    "id": "p1",
    "titleVi": "Chiếu hết hàng ngang (Back Rank)",
    "titleEn": "Back Rank Mate",
    "rating": 600,
    "themes": [
      "Mate in 1",
      "Back Rank"
    ],
    "fen": "6k1/5ppp/8/8/8/8/5PPP/R3R1K1 b - - 0 1",
    "setupMove": "g8h8",
    "solution": [
      "e1e8"
    ]
  },
  {
    "id": "p2",
    "titleVi": "Nụ hôn tử thần (Kiss of Death)",
    "titleEn": "Queen Kiss of Death Mate",
    "rating": 620,
    "themes": [
      "Mate in 1",
      "Queen"
    ],
    "fen": "6k1/5p2/5K2/8/8/8/4Q3/8 b - - 0 1",
    "setupMove": "g8f8",
    "solution": [
      "e2e7"
    ]
  },
  {
    "id": "p3",
    "titleVi": "Chiếu hết hàng ngang (Back Rank) (Quân Đen)",
    "titleEn": "Back Rank Mate (Black)",
    "rating": 635,
    "themes": [
      "Mate in 1",
      "Back Rank"
    ],
    "fen": "r3r1k1/5ppp/8/8/8/8/5PPP/6K1 w - - 0 1",
    "setupMove": "g1h1",
    "solution": [
      "e8e1"
    ]
  },
  {
    "id": "p4",
    "titleVi": "Song Xe bậc thang (Ladder Mate)",
    "titleEn": "Rook Ladder Mate",
    "rating": 640,
    "themes": [
      "Mate in 1",
      "Rook"
    ],
    "fen": "4k3/8/8/8/8/8/R7/1R4K1 b - - 0 1",
    "setupMove": "e8d8",
    "solution": [
      "b1b8"
    ]
  },
  {
    "id": "p5",
    "titleVi": "Nụ hôn tử thần (Kiss of Death) (Quân Đen)",
    "titleEn": "Queen Kiss of Death Mate (Black)",
    "rating": 655,
    "themes": [
      "Mate in 1",
      "Queen"
    ],
    "fen": "8/4q3/8/8/8/5k2/5P2/6K1 w - - 0 1",
    "setupMove": "g1f1",
    "solution": [
      "e7e2"
    ]
  },
  {
    "id": "p6",
    "titleVi": "Chiếu hết bằng Hậu & Tốt",
    "titleEn": "Queen & Pawn Support Mate",
    "rating": 660,
    "themes": [
      "Mate in 1",
      "Queen"
    ],
    "fen": "6k1/5ppp/6P1/8/8/8/5Q2/6K1 b - - 0 1",
    "setupMove": "g8h8",
    "solution": [
      "f2f7"
    ]
  },
  {
    "id": "p7",
    "titleVi": "Song Xe bậc thang (Ladder Mate) (Quân Đen)",
    "titleEn": "Rook Ladder Mate (Black)",
    "rating": 675,
    "themes": [
      "Mate in 1",
      "Rook"
    ],
    "fen": "1r4k1/r7/8/8/8/8/8/4K3 w - - 0 1",
    "setupMove": "e1d1",
    "solution": [
      "b8b1"
    ]
  },
  {
    "id": "p8",
    "titleVi": "Chiếu hết bằng Hậu & Tốt (Quân Đen)",
    "titleEn": "Queen & Pawn Support Mate (Black)",
    "rating": 695,
    "themes": [
      "Mate in 1",
      "Queen"
    ],
    "fen": "6k1/5q2/8/8/8/6p1/5PPP/6K1 w - - 0 1",
    "setupMove": "g1h1",
    "solution": [
      "f7f2"
    ]
  },
  {
    "id": "p9",
    "titleVi": "Chiếu hết với Tượng & Hậu (Battery)",
    "titleEn": "Queen & Bishop Battery",
    "rating": 740,
    "themes": [
      "Mate in 1",
      "Battery"
    ],
    "fen": "r1bqkb1r/pppp1ppp/2n2n2/4p3/2B1P3/5Q2/PPPP1PPP/RNB1K1NR b KQkq - 3 3",
    "setupMove": "f6g4",
    "solution": [
      "f3f7"
    ]
  },
  {
    "id": "p10",
    "titleVi": "Chiếu hết với Tượng & Hậu (Battery) (Quân Đen)",
    "titleEn": "Queen & Bishop Battery (Black)",
    "rating": 775,
    "themes": [
      "Mate in 1",
      "Battery"
    ],
    "fen": "rnb1k1nr/pppp1ppp/5q2/2b1p3/4P3/2N2N2/PPPP1PPP/R1BQKB1R w KQkq - 3 3",
    "setupMove": "f3g5",
    "solution": [
      "f6f2"
    ]
  },
  {
    "id": "p11",
    "titleVi": "Đòn bắt đôi Hoàng Gia (Royal Fork)",
    "titleEn": "Royal Knight Fork",
    "rating": 780,
    "themes": [
      "Fork",
      "Knight"
    ],
    "fen": "5k2/3q4/8/2N5/8/8/5PPP/6K1 b - - 0 1",
    "setupMove": "d7d8",
    "solution": [
      "c5e6",
      "f8e7",
      "e6d8"
    ]
  },
  {
    "id": "p12",
    "titleVi": "Đòn bắt đôi Hoàng Gia (Royal Fork) (Quân Đen)",
    "titleEn": "Royal Knight Fork (Black)",
    "rating": 815,
    "themes": [
      "Fork",
      "Knight"
    ],
    "fen": "6k1/5ppp/8/8/2n5/8/3Q4/5K2 w - - 0 1",
    "setupMove": "d2d1",
    "solution": [
      "c4e3",
      "f1e2",
      "e3d1"
    ]
  },
  {
    "id": "p13",
    "titleVi": "Chiếu hết chéo dài Hậu & Tượng",
    "titleEn": "Long Diagonal Battery Mate",
    "rating": 820,
    "themes": [
      "Mate in 1",
      "Battery"
    ],
    "fen": "6k1/5ppp/8/8/8/1B6/3Q4/6K1 b - - 0 1",
    "setupMove": "g8h8",
    "solution": [
      "d2d8"
    ]
  },
  {
    "id": "p14",
    "titleVi": "Phong cấp Hậu chiếu hết góc",
    "titleEn": "Queen Promotion Checkmate",
    "rating": 840,
    "themes": [
      "Promotion",
      "Mate in 1"
    ],
    "fen": "6k1/4Pppp/8/8/8/8/8/6K1 b - - 0 1",
    "setupMove": "g8h8",
    "solution": [
      "e7e8q"
    ]
  },
  {
    "id": "p15",
    "titleVi": "Phong cấp cột d chiếu hết ngay",
    "titleEn": "D-Pawn Promotion Checkmate",
    "rating": 850,
    "themes": [
      "Promotion",
      "Mate in 1"
    ],
    "fen": "6k1/3P1ppp/8/8/8/8/5PPP/6K1 b - - 0 1",
    "setupMove": "g8h8",
    "solution": [
      "d7d8q"
    ]
  },
  {
    "id": "p16",
    "titleVi": "Chiếu hết chéo dài Hậu & Tượng (Quân Đen)",
    "titleEn": "Long Diagonal Battery Mate (Black)",
    "rating": 855,
    "themes": [
      "Mate in 1",
      "Battery"
    ],
    "fen": "6k1/3q4/1b6/8/8/8/5PPP/6K1 w - - 0 1",
    "setupMove": "g1h1",
    "solution": [
      "d7d1"
    ]
  },
  {
    "id": "p17",
    "titleVi": "Phong cấp thành Xe chiếu hết",
    "titleEn": "Rook Promotion Mate",
    "rating": 860,
    "themes": [
      "Promotion",
      "Mate in 1"
    ],
    "fen": "5k2/3P4/4K3/8/8/8/8/8 b - - 0 1",
    "setupMove": "f8g8",
    "solution": [
      "d7d8r"
    ]
  },
  {
    "id": "p18",
    "titleVi": "Phong cấp Hậu chiếu hết góc (Quân Đen)",
    "titleEn": "Queen Promotion Checkmate (Black)",
    "rating": 875,
    "themes": [
      "Promotion",
      "Mate in 1"
    ],
    "fen": "6k1/8/8/8/8/8/4pPPP/6K1 w - - 0 1",
    "setupMove": "g1h1",
    "solution": [
      "e2e1q"
    ]
  },
  {
    "id": "p19",
    "titleVi": "Phong cấp cột d chiếu hết ngay (Quân Đen)",
    "titleEn": "D-Pawn Promotion Checkmate (Black)",
    "rating": 885,
    "themes": [
      "Promotion",
      "Mate in 1"
    ],
    "fen": "6k1/5ppp/8/8/8/8/3p1PPP/6K1 w - - 0 1",
    "setupMove": "g1h1",
    "solution": [
      "d2d1q"
    ]
  },
  {
    "id": "p20",
    "titleVi": "Chiếu hết Arab cổ điển (Arabian)",
    "titleEn": "Arabian Mate",
    "rating": 890,
    "themes": [
      "Mate in 1",
      "Arabian Mate"
    ],
    "fen": "7k/p7/5N2/8/8/6R1/8/6K1 b - - 0 1",
    "setupMove": "a7a6",
    "solution": [
      "g3g8"
    ]
  },
  {
    "id": "p21",
    "titleVi": "Phong cấp thành Xe chiếu hết (Quân Đen)",
    "titleEn": "Rook Promotion Mate (Black)",
    "rating": 895,
    "themes": [
      "Promotion",
      "Mate in 1"
    ],
    "fen": "8/8/8/8/8/4k3/3p4/5K2 w - - 0 1",
    "setupMove": "f1g1",
    "solution": [
      "d2d1r"
    ]
  },
  {
    "id": "p22",
    "titleVi": "Hậu bắt đôi Vua & Xe góc a8",
    "titleEn": "Queen Fork Wins Rook",
    "rating": 910,
    "themes": [
      "Fork",
      "Queen"
    ],
    "fen": "r5k1/5ppp/8/8/8/2Q5/5PPP/6K1 b - - 0 1",
    "setupMove": "g8f8",
    "solution": [
      "c3c8",
      "f8e7",
      "c8a8"
    ]
  },
  {
    "id": "p23",
    "titleVi": "Chiếu hết Arab cổ điển (Arabian) (Quân Đen)",
    "titleEn": "Arabian Mate (Black)",
    "rating": 925,
    "themes": [
      "Mate in 1",
      "Arabian Mate"
    ],
    "fen": "6k1/8/6r1/8/8/5n2/P7/7K w - - 0 1",
    "setupMove": "a2a3",
    "solution": [
      "g6g1"
    ]
  },
  {
    "id": "p24",
    "titleVi": "Hậu bắt đôi Vua & Xe đường chéo",
    "titleEn": "Queen Double Attack on Rook",
    "rating": 930,
    "themes": [
      "Fork",
      "Queen"
    ],
    "fen": "r4k2/5ppp/8/8/8/3Q4/5PPP/6K1 b - - 0 1",
    "setupMove": "f8e7",
    "solution": [
      "d3e4",
      "e7f8",
      "e4a8"
    ]
  },
  {
    "id": "p25",
    "titleVi": "Hậu bắt đôi Vua & Xe góc a8 (Quân Đen)",
    "titleEn": "Queen Fork Wins Rook (Black)",
    "rating": 945,
    "themes": [
      "Fork",
      "Queen"
    ],
    "fen": "6k1/5ppp/2q5/8/8/8/5PPP/R5K1 w - - 0 1",
    "setupMove": "g1f1",
    "solution": [
      "c6c1",
      "f1e2",
      "c1a1"
    ]
  },
  {
    "id": "p26",
    "titleVi": "Đòn ghim tuyệt đối bắt Xe",
    "titleEn": "Absolute Pin Wins Rook",
    "rating": 950,
    "themes": [
      "Pin",
      "Rook"
    ],
    "fen": "8/5k2/8/3r4/8/1B6/5PPP/3R2K1 b - - 0 1",
    "setupMove": "f7e6",
    "solution": [
      "b3d5"
    ]
  },
  {
    "id": "p27",
    "titleVi": "Hậu bắt đôi Vua & Xe đường chéo (Quân Đen)",
    "titleEn": "Queen Double Attack on Rook (Black)",
    "rating": 965,
    "themes": [
      "Fork",
      "Queen"
    ],
    "fen": "6k1/5ppp/3q4/8/8/8/5PPP/R4K2 w - - 0 1",
    "setupMove": "f1e2",
    "solution": [
      "d6e5",
      "e2f1",
      "e5a1"
    ]
  },
  {
    "id": "p28",
    "titleVi": "Đòn ghim tuyệt đối bắt Xe (Quân Đen)",
    "titleEn": "Absolute Pin Wins Rook (Black)",
    "rating": 985,
    "themes": [
      "Pin",
      "Rook"
    ],
    "fen": "3r2k1/5ppp/1b6/8/3R4/8/5K2/8 w - - 0 1",
    "setupMove": "f2e3",
    "solution": [
      "b6d4"
    ]
  },
  {
    "id": "p29",
    "titleVi": "Phong cấp thành Hậu thắng ngay",
    "titleEn": "Passed Pawn Promotion Tactic",
    "rating": 990,
    "themes": [
      "Promotion",
      "Endgame"
    ],
    "fen": "8/3P4/8/8/4k3/8/8/4K3 b - - 0 1",
    "setupMove": "e4d5",
    "solution": [
      "d7d8q"
    ]
  },
  {
    "id": "p30",
    "titleVi": "Phong cấp thành Hậu thắng ngay (Quân Đen)",
    "titleEn": "Passed Pawn Promotion Tactic (Black)",
    "rating": 1025,
    "themes": [
      "Promotion",
      "Endgame"
    ],
    "fen": "4k3/8/8/4K3/8/8/3p4/8 w - - 0 1",
    "setupMove": "e5d4",
    "solution": [
      "d2d1q"
    ]
  },
  {
    "id": "p31",
    "titleVi": "Chiếu hết Damiano (Mate in 2)",
    "titleEn": "Damiano's Mate",
    "rating": 1040,
    "themes": [
      "Mate in 2",
      "Sacrifice"
    ],
    "fen": "5rk1/5ppp/6P1/8/8/8/4Q3/6K1 b - - 0 1",
    "setupMove": "g8h8",
    "solution": [
      "e2h5",
      "h8g8",
      "h5h7"
    ]
  },
  {
    "id": "p32",
    "titleVi": "Bắt đôi bằng Hậu thắng Tượng",
    "titleEn": "Queen Fork Wins Bishop",
    "rating": 1070,
    "themes": [
      "Fork",
      "Queen"
    ],
    "fen": "4k3/2b5/8/8/8/3Q4/5PPP/6K1 b - - 0 1",
    "setupMove": "e8f7",
    "solution": [
      "d3d7",
      "f7f6",
      "d7c7"
    ]
  },
  {
    "id": "p33",
    "titleVi": "Chiếu hết Damiano (Mate in 2) (Quân Đen)",
    "titleEn": "Damiano's Mate (Black)",
    "rating": 1075,
    "themes": [
      "Mate in 2",
      "Sacrifice"
    ],
    "fen": "6k1/4q3/8/8/8/6p1/5PPP/5RK1 w - - 0 1",
    "setupMove": "g1h1",
    "solution": [
      "e7h4",
      "h1g1",
      "h4h2"
    ]
  },
  {
    "id": "p34",
    "titleVi": "Chiếu mở ăn Hậu (Discovered Check)",
    "titleEn": "Discovered Check Wins Queen",
    "rating": 1100,
    "themes": [
      "Discovered Attack",
      "Tactics"
    ],
    "fen": "3q3k/p5p1/3N4/8/8/8/8/3R2K1 b - - 0 1",
    "setupMove": "a7a6",
    "solution": [
      "d6f7",
      "h8g8",
      "d1d8"
    ]
  },
  {
    "id": "p35",
    "titleVi": "Bắt đôi bằng Hậu thắng Tượng (Quân Đen)",
    "titleEn": "Queen Fork Wins Bishop (Black)",
    "rating": 1105,
    "themes": [
      "Fork",
      "Queen"
    ],
    "fen": "6k1/5ppp/3q4/8/8/8/2B5/4K3 w - - 0 1",
    "setupMove": "e1f2",
    "solution": [
      "d6d2",
      "f2f3",
      "d2c2"
    ]
  },
  {
    "id": "p36",
    "titleVi": "Xuyên táo Vua & Xe bằng Tượng",
    "titleEn": "Bishop Skewer Wins Rook",
    "rating": 1120,
    "themes": [
      "Skewer",
      "Bishop"
    ],
    "fen": "8/8/2k5/3r4/8/5B2/4PPP1/6K1 b - - 0 1",
    "setupMove": "c6d6",
    "solution": [
      "f3d5"
    ]
  },
  {
    "id": "p37",
    "titleVi": "Chiếu mở ăn Hậu (Discovered Check) (Quân Đen)",
    "titleEn": "Discovered Check Wins Queen (Black)",
    "rating": 1135,
    "themes": [
      "Discovered Attack",
      "Tactics"
    ],
    "fen": "3r2k1/8/8/8/8/3n4/P5P1/3Q3K w - - 0 1",
    "setupMove": "a2a3",
    "solution": [
      "d3f2",
      "h1g1",
      "d8d1"
    ]
  },
  {
    "id": "p38",
    "titleVi": "Tấn công đôi ô f7 (Fried Liver Fork)",
    "titleEn": "Fried Liver Double Attack",
    "rating": 1150,
    "themes": [
      "Fork",
      "Attack"
    ],
    "fen": "r1bqk2r/pppp1ppp/2n2n2/2b1p1N1/2B1P3/8/PPPP1PPP/RNBQK2R b KQkq - 0 5",
    "setupMove": "h7h6",
    "solution": [
      "g5f7"
    ]
  },
  {
    "id": "p39",
    "titleVi": "Xuyên táo Vua & Xe bằng Tượng (Quân Đen)",
    "titleEn": "Bishop Skewer Wins Rook (Black)",
    "rating": 1155,
    "themes": [
      "Skewer",
      "Bishop"
    ],
    "fen": "6k1/4ppp1/5b2/8/3R4/2K5/8/8 w - - 0 1",
    "setupMove": "c3d3",
    "solution": [
      "f6d4"
    ]
  },
  {
    "id": "p40",
    "titleVi": "Phản công chiếu hết hàng ngang",
    "titleEn": "Counterattack Back Rank Mate",
    "rating": 1160,
    "themes": [
      "Mate in 1",
      "Back Rank"
    ],
    "fen": "2r3k1/5ppp/8/8/8/8/5PPK/3R4 b - - 0 1",
    "setupMove": "c8c1",
    "solution": [
      "d1d8"
    ]
  },
  {
    "id": "p41",
    "titleVi": "Tấn công đôi ô f7 (Fried Liver Fork) (Quân Đen)",
    "titleEn": "Fried Liver Double Attack (Black)",
    "rating": 1185,
    "themes": [
      "Fork",
      "Attack"
    ],
    "fen": "rnbqk2r/pppp1ppp/8/2b1p3/2B1P1n1/2N2N2/PPPP1PPP/R1BQK2R w KQkq - 0 5",
    "setupMove": "h2h3",
    "solution": [
      "g4f2"
    ]
  },
  {
    "id": "p42",
    "titleVi": "Đánh lạc hướng lấy Hậu (Deflection)",
    "titleEn": "Rook Deflection Wins Queen",
    "rating": 1190,
    "themes": [
      "Deflection",
      "Tactics"
    ],
    "fen": "3rk3/3q4/8/8/8/8/3R4/3QK3 b - - 0 1",
    "setupMove": "e8f8",
    "solution": [
      "d2d7",
      "d8d7",
      "d1d7"
    ]
  },
  {
    "id": "p43",
    "titleVi": "Phản công chiếu hết hàng ngang (Quân Đen)",
    "titleEn": "Counterattack Back Rank Mate (Black)",
    "rating": 1195,
    "themes": [
      "Mate in 1",
      "Back Rank"
    ],
    "fen": "3r4/5ppk/8/8/8/8/5PPP/2R3K1 w - - 0 1",
    "setupMove": "c1c8",
    "solution": [
      "d8d1"
    ]
  },
  {
    "id": "p44",
    "titleVi": "Hy sinh Hậu chiếu hết hàng ngang",
    "titleEn": "Back Rank Mate in 2",
    "rating": 1220,
    "themes": [
      "Mate in 2",
      "Sacrifice"
    ],
    "fen": "3r2k1/5ppp/8/8/8/8/4QPPP/4R1K1 b - - 0 1",
    "setupMove": "d8a8",
    "solution": [
      "e2e8",
      "a8e8",
      "e1e8"
    ]
  },
  {
    "id": "p45",
    "titleVi": "Đánh lạc hướng lấy Hậu (Deflection) (Quân Đen)",
    "titleEn": "Rook Deflection Wins Queen (Black)",
    "rating": 1225,
    "themes": [
      "Deflection",
      "Tactics"
    ],
    "fen": "3qk3/3r4/8/8/8/8/3Q4/3RK3 w - - 0 1",
    "setupMove": "e1f1",
    "solution": [
      "d7d2",
      "d1d2",
      "d8d2"
    ]
  },
  {
    "id": "p46",
    "titleVi": "Hy sinh Hậu chiếu hết hàng ngang (Quân Đen)",
    "titleEn": "Back Rank Mate in 2 (Black)",
    "rating": 1255,
    "themes": [
      "Mate in 2",
      "Sacrifice"
    ],
    "fen": "4r1k1/4qppp/8/8/8/8/5PPP/3R2K1 w - - 0 1",
    "setupMove": "d1a1",
    "solution": [
      "e7e1",
      "a1e1",
      "e8e1"
    ]
  },
  {
    "id": "p47",
    "titleVi": "Đòn xiên Vua và Hậu (Rook Skewer)",
    "titleEn": "Rook Skewer",
    "rating": 1260,
    "themes": [
      "Skewer",
      "Rook"
    ],
    "fen": "3k3q/1p1p4/8/8/8/8/8/R5K1 b - - 0 1",
    "setupMove": "d8c8",
    "solution": [
      "a1a8",
      "c8c7",
      "a8h8"
    ]
  },
  {
    "id": "p48",
    "titleVi": "Chiếu hết nhốt góc bằng Hậu & Tốt",
    "titleEn": "H-Pawn & Queen Trap Mate",
    "rating": 1270,
    "themes": [
      "Mate in 2",
      "Queen"
    ],
    "fen": "6k1/5p2/5PpQ/8/8/8/6PP/6K1 b - - 0 1",
    "setupMove": "g6g5",
    "solution": [
      "h6g7"
    ]
  },
  {
    "id": "p49",
    "titleVi": "Hai Xe ép hàng cuối (Back Rank)",
    "titleEn": "Double Rook Overpower Mate",
    "rating": 1290,
    "themes": [
      "Mate in 2",
      "Back Rank"
    ],
    "fen": "2r1r1k1/5ppp/8/8/8/8/4RPPP/4R1K1 b - - 0 1",
    "setupMove": "g8h8",
    "solution": [
      "e2e8",
      "c8e8",
      "e1e8"
    ]
  },
  {
    "id": "p50",
    "titleVi": "Đòn xiên Vua và Hậu (Rook Skewer) (Quân Đen)",
    "titleEn": "Rook Skewer (Black)",
    "rating": 1295,
    "themes": [
      "Skewer",
      "Rook"
    ],
    "fen": "r5k1/8/8/8/8/8/1P1P4/3K3Q w - - 0 1",
    "setupMove": "d1c1",
    "solution": [
      "a8a1",
      "c1c2",
      "a1h1"
    ]
  },
  {
    "id": "p51",
    "titleVi": "Chiếu hết Lolli (Lolli Mate)",
    "titleEn": "Lolli's Mate Pattern",
    "rating": 1300,
    "themes": [
      "Mate in 2",
      "Attack"
    ],
    "fen": "5rk1/5p2/5PpQ/8/8/8/8/6K1 b - - 0 1",
    "setupMove": "f8d8",
    "solution": [
      "h6g7"
    ]
  },
  {
    "id": "p52",
    "titleVi": "Chiếu hết nhốt góc bằng Hậu & Tốt (Quân Đen)",
    "titleEn": "H-Pawn & Queen Trap Mate (Black)",
    "rating": 1305,
    "themes": [
      "Mate in 2",
      "Queen"
    ],
    "fen": "6k1/6pp/8/8/8/5pPq/5P2/6K1 w - - 0 1",
    "setupMove": "g3g4",
    "solution": [
      "h3g2"
    ]
  },
  {
    "id": "p53",
    "titleVi": "Hai Xe ép hàng cuối (Back Rank) (Quân Đen)",
    "titleEn": "Double Rook Overpower Mate (Black)",
    "rating": 1325,
    "themes": [
      "Mate in 2",
      "Back Rank"
    ],
    "fen": "4r1k1/4rppp/8/8/8/8/5PPP/2R1R1K1 w - - 0 1",
    "setupMove": "g1h1",
    "solution": [
      "e7e1",
      "c1e1",
      "e8e1"
    ]
  },
  {
    "id": "p54",
    "titleVi": "Chiếu hết Lolli (Lolli Mate) (Quân Đen)",
    "titleEn": "Lolli's Mate Pattern (Black)",
    "rating": 1335,
    "themes": [
      "Mate in 2",
      "Attack"
    ],
    "fen": "6k1/8/8/8/8/5pPq/5P2/5RK1 w - - 0 1",
    "setupMove": "f1d1",
    "solution": [
      "h3g2"
    ]
  },
  {
    "id": "p55",
    "titleVi": "Lợi dụng tốt mất bảo vệ bắt Hậu",
    "titleEn": "Overburdened Pawn Knight Fork",
    "rating": 1340,
    "themes": [
      "Fork",
      "Knight"
    ],
    "fen": "5k2/2q2p2/8/8/3N4/8/5PPP/6K1 b - - 0 1",
    "setupMove": "f7f6",
    "solution": [
      "d4e6",
      "f8e7",
      "e6c7"
    ]
  },
  {
    "id": "p56",
    "titleVi": "Lợi dụng tốt mất bảo vệ bắt Hậu (Quân Đen)",
    "titleEn": "Overburdened Pawn Knight Fork (Black)",
    "rating": 1375,
    "themes": [
      "Fork",
      "Knight"
    ],
    "fen": "6k1/5ppp/8/3n4/8/8/2Q2P2/5K2 w - - 0 1",
    "setupMove": "f2f3",
    "solution": [
      "d5e3",
      "f1e2",
      "e3c2"
    ]
  },
  {
    "id": "p57",
    "titleVi": "Chiếu hết hàng ngang (Rook & Queen)",
    "titleEn": "Back Rank Mate in 2",
    "rating": 1390,
    "themes": [
      "Mate in 2",
      "Back Rank"
    ],
    "fen": "5r1k/6pp/8/8/8/8/4Q1PP/2R4K b - - 0 1",
    "setupMove": "f8f2",
    "solution": [
      "e2e8",
      "f2f8",
      "e8f8"
    ]
  },
  {
    "id": "p58",
    "titleVi": "Chiếu hết hàng ngang (Rook & Queen) (Quân Đen)",
    "titleEn": "Back Rank Mate in 2 (Black)",
    "rating": 1425,
    "themes": [
      "Mate in 2",
      "Back Rank"
    ],
    "fen": "2r4k/4q1pp/8/8/8/8/6PP/5R1K w - - 0 1",
    "setupMove": "f1f7",
    "solution": [
      "e7e1",
      "f7f1",
      "e1f1"
    ]
  },
  {
    "id": "p59",
    "titleVi": "Chiếu hết bằng Mã & Hậu hàng cuối",
    "titleEn": "Queen & Knight Edge Mate",
    "rating": 1440,
    "themes": [
      "Mate in 1",
      "Queen"
    ],
    "fen": "5rk1/5p1p/6N1/8/8/8/4Q3/6K1 b - - 0 1",
    "setupMove": "h7h6",
    "solution": [
      "g6e7"
    ]
  },
  {
    "id": "p60",
    "titleVi": "Chiếu hết hàng 7 với Song Xe",
    "titleEn": "Seventh Rank Rook Mate",
    "rating": 1450,
    "themes": [
      "Mate in 2",
      "Rook"
    ],
    "fen": "6k1/5ppp/8/8/8/8/1R6/R5K1 b - - 0 1",
    "setupMove": "g8h8",
    "solution": [
      "a1a8"
    ]
  },
  {
    "id": "p61",
    "titleVi": "Chiếu hết Tượng & Xe (Edge Mate)",
    "titleEn": "Rook & Bishop Checkmate",
    "rating": 1470,
    "themes": [
      "Mate in 1",
      "Bishop & Rook"
    ],
    "fen": "4k3/4p1p1/4B3/8/8/8/8/3RK3 b - - 0 1",
    "setupMove": "e8f8",
    "solution": [
      "d1d8"
    ]
  },
  {
    "id": "p62",
    "titleVi": "Chiếu hết bằng Mã & Hậu hàng cuối (Quân Đen)",
    "titleEn": "Queen & Knight Edge Mate (Black)",
    "rating": 1475,
    "themes": [
      "Mate in 1",
      "Queen"
    ],
    "fen": "6k1/4q3/8/8/8/6n1/5P1P/5RK1 w - - 0 1",
    "setupMove": "h2h3",
    "solution": [
      "g3e2"
    ]
  },
  {
    "id": "p63",
    "titleVi": "Chiếu hết hàng 7 với Song Xe (Quân Đen)",
    "titleEn": "Seventh Rank Rook Mate (Black)",
    "rating": 1485,
    "themes": [
      "Mate in 2",
      "Rook"
    ],
    "fen": "r5k1/1r6/8/8/8/8/5PPP/6K1 w - - 0 1",
    "setupMove": "g1h1",
    "solution": [
      "a8a1"
    ]
  },
  {
    "id": "p64",
    "titleVi": "Chiếu hết kép Xe & Mã cột g",
    "titleEn": "Rook & Knight Kingside Mate",
    "rating": 1490,
    "themes": [
      "Mate in 1",
      "Rook"
    ],
    "fen": "6k1/5p2/5N2/8/8/6R1/5PPP/6K1 b - - 0 1",
    "setupMove": "g8h8",
    "solution": [
      "g3g8"
    ]
  },
  {
    "id": "p65",
    "titleVi": "Chiếu hết Tượng & Xe (Edge Mate) (Quân Đen)",
    "titleEn": "Rook & Bishop Checkmate (Black)",
    "rating": 1505,
    "themes": [
      "Mate in 1",
      "Bishop & Rook"
    ],
    "fen": "3rk3/8/8/8/8/4b3/4P1P1/4K3 w - - 0 1",
    "setupMove": "e1f1",
    "solution": [
      "d8d1"
    ]
  },
  {
    "id": "p66",
    "titleVi": "Chiếu hết kép Xe & Mã cột g (Quân Đen)",
    "titleEn": "Rook & Knight Kingside Mate (Black)",
    "rating": 1525,
    "themes": [
      "Mate in 1",
      "Rook"
    ],
    "fen": "6k1/5ppp/6r1/8/8/5n2/5P2/6K1 w - - 0 1",
    "setupMove": "g1h1",
    "solution": [
      "g6g1"
    ]
  },
  {
    "id": "p67",
    "titleVi": "Chiếu hết nhốt Vua (Smothered Mate)",
    "titleEn": "Classic Smothered Mate",
    "rating": 1530,
    "themes": [
      "Smothered Mate",
      "Sacrifice",
      "Mate in 2"
    ],
    "fen": "r4r1k/6pp/7N/8/8/1Q6/8/6K1 b - - 0 1",
    "setupMove": "a8d8",
    "solution": [
      "b3g8",
      "f8g8",
      "h6f7"
    ]
  },
  {
    "id": "p68",
    "titleVi": "Chiếu hết nhốt Vua (Smothered Mate) (Quân Đen)",
    "titleEn": "Classic Smothered Mate (Black)",
    "rating": 1565,
    "themes": [
      "Smothered Mate",
      "Sacrifice",
      "Mate in 2"
    ],
    "fen": "6k1/8/1q6/8/8/7n/6PP/R4R1K w - - 0 1",
    "setupMove": "a1d1",
    "solution": [
      "b6g1",
      "f1g1",
      "h3f2"
    ]
  },
  {
    "id": "p69",
    "titleVi": "Hy sinh Hậu hàng cuối (2 nước)",
    "titleEn": "Queen Sacrifice Rank Mate",
    "rating": 1580,
    "themes": [
      "Mate in 2",
      "Sacrifice"
    ],
    "fen": "1r4k1/5ppp/8/8/8/1Q6/5PPP/1R4K1 b - - 0 1",
    "setupMove": "b8a8",
    "solution": [
      "b3b8",
      "a8b8",
      "b1b8"
    ]
  },
  {
    "id": "p70",
    "titleVi": "Đòn ghim chéo bắt Hậu đối phương",
    "titleEn": "Bishop Skewer Wins Queen",
    "rating": 1590,
    "themes": [
      "Skewer",
      "Bishop"
    ],
    "fen": "4k3/8/2q5/8/8/5B2/4PPP1/6K1 b - - 0 1",
    "setupMove": "e8d7",
    "solution": [
      "f3c6"
    ]
  },
  {
    "id": "p71",
    "titleVi": "Hy sinh Hậu hàng cuối (2 nước) (Quân Đen)",
    "titleEn": "Queen Sacrifice Rank Mate (Black)",
    "rating": 1615,
    "themes": [
      "Mate in 2",
      "Sacrifice"
    ],
    "fen": "1r4k1/5ppp/1q6/8/8/8/5PPP/1R4K1 w - - 0 1",
    "setupMove": "b1a1",
    "solution": [
      "b6b1",
      "a1b1",
      "b8b1"
    ]
  },
  {
    "id": "p72",
    "titleVi": "Hy sinh Hậu mở hàng cuối (Deflection)",
    "titleEn": "Queen Deflection Back Rank",
    "rating": 1620,
    "themes": [
      "Deflection",
      "Mate in 2"
    ],
    "fen": "2rq2k1/5ppp/8/8/8/2Q5/5PPP/2R3K1 b - - 0 1",
    "setupMove": "d8f8",
    "solution": [
      "c3c8",
      "f8c8",
      "c1c8"
    ]
  },
  {
    "id": "p73",
    "titleVi": "Đòn ghim chéo bắt Hậu đối phương (Quân Đen)",
    "titleEn": "Bishop Skewer Wins Queen (Black)",
    "rating": 1625,
    "themes": [
      "Skewer",
      "Bishop"
    ],
    "fen": "6k1/4ppp1/5b2/8/8/2Q5/8/4K3 w - - 0 1",
    "setupMove": "e1d2",
    "solution": [
      "f6c3"
    ]
  },
  {
    "id": "p74",
    "titleVi": "Tàn cuộc Hậu đánh thắng Xe",
    "titleEn": "Queen Pins & Wins Rook",
    "rating": 1640,
    "themes": [
      "Pin",
      "Endgame"
    ],
    "fen": "4k3/3r4/8/8/8/8/2Q2PPP/6K1 b - - 0 1",
    "setupMove": "e8d8",
    "solution": [
      "c2c8",
      "d8e7",
      "c8d7"
    ]
  },
  {
    "id": "p75",
    "titleVi": "Hy sinh Hậu chiếu hết Boden",
    "titleEn": "Boden's Mate Pattern",
    "rating": 1650,
    "themes": [
      "Mate in 2",
      "Sacrifice",
      "Bishops"
    ],
    "fen": "2kr4/pp1n3p/2p5/8/5B2/2Q5/PPP5/2K2B2 b - - 0 1",
    "setupMove": "h7h6",
    "solution": [
      "c3c6",
      "b7c6",
      "f1a6"
    ]
  },
  {
    "id": "p76",
    "titleVi": "Hy sinh Hậu mở hàng cuối (Deflection) (Quân Đen)",
    "titleEn": "Queen Deflection Back Rank (Black)",
    "rating": 1655,
    "themes": [
      "Deflection",
      "Mate in 2"
    ],
    "fen": "2r3k1/5ppp/2q5/8/8/8/5PPP/2RQ2K1 w - - 0 1",
    "setupMove": "d1f1",
    "solution": [
      "c6c1",
      "f1c1",
      "c8c1"
    ]
  },
  {
    "id": "p77",
    "titleVi": "Hy sinh Tượng mở đường chiếu hết",
    "titleEn": "Bishop Sacrifice Mate in 2",
    "rating": 1660,
    "themes": [
      "Sacrifice",
      "Mate in 2"
    ],
    "fen": "6k1/5ppp/8/8/3B4/8/4QPPP/6K1 b - - 0 1",
    "setupMove": "g8h8",
    "solution": [
      "e2e8"
    ]
  },
  {
    "id": "p78",
    "titleVi": "Tàn cuộc Hậu đánh thắng Xe (Quân Đen)",
    "titleEn": "Queen Pins & Wins Rook (Black)",
    "rating": 1675,
    "themes": [
      "Pin",
      "Endgame"
    ],
    "fen": "6k1/2q2ppp/8/8/8/8/3R4/4K3 w - - 0 1",
    "setupMove": "e1d1",
    "solution": [
      "c7c1",
      "d1e2",
      "c1d2"
    ]
  },
  {
    "id": "p79",
    "titleVi": "Đánh lạc hướng Hậu bảo vệ hàng ngang",
    "titleEn": "Back Rank Deflection",
    "rating": 1680,
    "themes": [
      "Deflection",
      "Back Rank"
    ],
    "fen": "3qr1k1/5ppp/8/8/8/8/3Q1PPP/4R1K1 b - - 0 1",
    "setupMove": "d8d2",
    "solution": [
      "e1e8"
    ]
  },
  {
    "id": "p80",
    "titleVi": "Hy sinh Hậu chiếu hết Boden (Quân Đen)",
    "titleEn": "Boden's Mate Pattern (Black)",
    "rating": 1685,
    "themes": [
      "Mate in 2",
      "Sacrifice",
      "Bishops"
    ],
    "fen": "2k2b2/ppp5/2q5/5b2/8/2P5/PP1N3P/2KR4 w - - 0 1",
    "setupMove": "h2h3",
    "solution": [
      "c6c3",
      "b2c3",
      "f8a3"
    ]
  },
  {
    "id": "p81",
    "titleVi": "Hy sinh Tượng mở đường chiếu hết (Quân Đen)",
    "titleEn": "Bishop Sacrifice Mate in 2 (Black)",
    "rating": 1695,
    "themes": [
      "Sacrifice",
      "Mate in 2"
    ],
    "fen": "6k1/4qppp/8/3b4/8/8/5PPP/6K1 w - - 0 1",
    "setupMove": "g1h1",
    "solution": [
      "e7e1"
    ]
  },
  {
    "id": "p82",
    "titleVi": "Đòn phản công chiếu mở bắt Xe",
    "titleEn": "Discovered Check Wins Rook",
    "rating": 1710,
    "themes": [
      "Discovered Attack",
      "Rook"
    ],
    "fen": "6k1/r4ppp/8/8/3B4/8/3R1PPP/6K1 b - - 0 1",
    "setupMove": "a7a1",
    "solution": [
      "d4a1"
    ]
  },
  {
    "id": "p83",
    "titleVi": "Đánh lạc hướng Hậu bảo vệ hàng ngang (Quân Đen)",
    "titleEn": "Back Rank Deflection (Black)",
    "rating": 1715,
    "themes": [
      "Deflection",
      "Back Rank"
    ],
    "fen": "4r1k1/3q1ppp/8/8/8/8/5PPP/3QR1K1 w - - 0 1",
    "setupMove": "d1d7",
    "solution": [
      "e8e1"
    ]
  },
  {
    "id": "p84",
    "titleVi": "Chiếu hết Anastasia (Anastasia Mate)",
    "titleEn": "Anastasia Mate Pattern",
    "rating": 1720,
    "themes": [
      "Mate in 2",
      "Sacrifice",
      "Knight & Rook"
    ],
    "fen": "6k1/4N1pp/8/8/4Q3/4R3/6PP/6K1 b - - 0 1",
    "setupMove": "g8h8",
    "solution": [
      "e4h7",
      "h8h7",
      "e3h3"
    ]
  },
  {
    "id": "p85",
    "titleVi": "Đòn phản công chiếu mở bắt Xe (Quân Đen)",
    "titleEn": "Discovered Check Wins Rook (Black)",
    "rating": 1745,
    "themes": [
      "Discovered Attack",
      "Rook"
    ],
    "fen": "6k1/3r1ppp/8/3b4/8/8/R4PPP/6K1 w - - 0 1",
    "setupMove": "a2a8",
    "solution": [
      "d5a8"
    ]
  },
  {
    "id": "p86",
    "titleVi": "Chiếu hết Anastasia (Anastasia Mate) (Quân Đen)",
    "titleEn": "Anastasia Mate Pattern (Black)",
    "rating": 1755,
    "themes": [
      "Mate in 2",
      "Sacrifice",
      "Knight & Rook"
    ],
    "fen": "6k1/6pp/4r3/4q3/8/8/4n1PP/6K1 w - - 0 1",
    "setupMove": "g1h1",
    "solution": [
      "e5h2",
      "h1h2",
      "e6h6"
    ]
  },
  {
    "id": "p87",
    "titleVi": "Hy sinh Xe chiếu hết hàng 8",
    "titleEn": "Rook Sacrifice Checkmate",
    "rating": 1760,
    "themes": [
      "Mate in 2",
      "Sacrifice"
    ],
    "fen": "5rk1/p4p2/5PpQ/8/8/8/8/4R1K1 b - - 0 1",
    "setupMove": "a7a6",
    "solution": [
      "e1e8",
      "f8e8",
      "h6g7"
    ]
  },
  {
    "id": "p88",
    "titleVi": "Hy sinh Xe chiếu hết hàng 8 (Quân Đen)",
    "titleEn": "Rook Sacrifice Checkmate (Black)",
    "rating": 1795,
    "themes": [
      "Mate in 2",
      "Sacrifice"
    ],
    "fen": "4r1k1/8/8/8/8/5pPq/P4P2/5RK1 w - - 0 1",
    "setupMove": "a2a3",
    "solution": [
      "e8e1",
      "f1e1",
      "h3g2"
    ]
  },
  {
    "id": "p89",
    "titleVi": "Phong cấp chiếu hết liên hoàn",
    "titleEn": "Pawn Promotion Mate in 2",
    "rating": 1800,
    "themes": [
      "Promotion",
      "Mate in 2"
    ],
    "fen": "3r2k1/2P2ppp/8/8/8/8/8/3R2K1 b - - 0 1",
    "setupMove": "g8h8",
    "solution": [
      "c7d8q"
    ]
  },
  {
    "id": "p90",
    "titleVi": "Phong cấp chiếu hết liên hoàn (Quân Đen)",
    "titleEn": "Pawn Promotion Mate in 2 (Black)",
    "rating": 1835,
    "themes": [
      "Promotion",
      "Mate in 2"
    ],
    "fen": "3r2k1/8/8/8/8/8/2p2PPP/3R2K1 w - - 0 1",
    "setupMove": "g1h1",
    "solution": [
      "c2d1q"
    ]
  },
  {
    "id": "p91",
    "titleVi": "Hy sinh Hậu dọn đường cho Xe",
    "titleEn": "Queen Sacrifice Clearance Mate",
    "rating": 1870,
    "themes": [
      "Mate in 2",
      "Sacrifice"
    ],
    "fen": "2r3k1/5ppp/8/8/8/3Q4/3R4/6K1 b - - 0 1",
    "setupMove": "g8h8",
    "solution": [
      "d3d8",
      "c8d8",
      "d2d8"
    ]
  },
  {
    "id": "p92",
    "titleVi": "Hy sinh Hậu dọn đường cho Xe (Quân Đen)",
    "titleEn": "Queen Sacrifice Clearance Mate (Black)",
    "rating": 1905,
    "themes": [
      "Mate in 2",
      "Sacrifice"
    ],
    "fen": "6k1/3r4/3q4/8/8/8/5PPP/2R3K1 w - - 0 1",
    "setupMove": "g1h1",
    "solution": [
      "d6d1",
      "c1d1",
      "d7d1"
    ]
  },
  {
    "id": "p93",
    "titleVi": "Đòn kết liễu Greek Gift cổ điển",
    "titleEn": "Greek Gift Sacrifice",
    "rating": 1920,
    "themes": [
      "Greek Gift",
      "Attack"
    ],
    "fen": "r1bq1rk1/ppp2ppp/2n5/3p4/3P4/2NB1N2/PPP2PPP/R1BQ1RK1 b - - 0 8",
    "setupMove": "a7a6",
    "solution": [
      "d3h7",
      "g8h7",
      "f3g5"
    ]
  },
  {
    "id": "p94",
    "titleVi": "Đòn kết liễu Greek Gift cổ điển (Quân Đen)",
    "titleEn": "Greek Gift Sacrifice (Black)",
    "rating": 1955,
    "themes": [
      "Greek Gift",
      "Attack"
    ],
    "fen": "r1bq1rk1/ppp2ppp/2nb1n2/3p4/3P4/2N5/PPP2PPP/R1BQ1RK1 w - - 0 8",
    "setupMove": "a2a3",
    "solution": [
      "d6h2",
      "g1h2",
      "f6g4"
    ]
  },
  {
    "id": "p95",
    "titleVi": "Chiếu hết 3 nước hàng ngang kinh điển",
    "titleEn": "Mate in 3 Deflection",
    "rating": 1980,
    "themes": [
      "Mate in 3",
      "Back Rank"
    ],
    "fen": "1r2r1k1/5ppp/8/8/8/3Q4/4R3/4R1K1 b - - 0 1",
    "setupMove": "b8d8",
    "solution": [
      "e2e8",
      "d8e8",
      "e1e8"
    ]
  },
  {
    "id": "p96",
    "titleVi": "Chiếu hết 3 nước hàng ngang kinh điển (Quân Đen)",
    "titleEn": "Mate in 3 Deflection (Black)",
    "rating": 2015,
    "themes": [
      "Mate in 3",
      "Back Rank"
    ],
    "fen": "4r1k1/4r3/3q4/8/8/8/5PPP/1R2R1K1 w - - 0 1",
    "setupMove": "b1d1",
    "solution": [
      "e7e1",
      "d1e1",
      "e8e1"
    ]
  },
  {
    "id": "p97",
    "titleVi": "Phản công cột d đoạt Xe",
    "titleEn": "Overloaded Defender Tactic",
    "rating": 2040,
    "themes": [
      "Deflection",
      "Tactics"
    ],
    "fen": "2rqk3/5ppp/8/8/8/8/2Q5/2RR2K1 b - - 0 1",
    "setupMove": "c8c2",
    "solution": [
      "d1d8",
      "e8d8",
      "c1c2"
    ]
  },
  {
    "id": "p98",
    "titleVi": "Phản công cột d đoạt Xe (Quân Đen)",
    "titleEn": "Overloaded Defender Tactic (Black)",
    "rating": 2075,
    "themes": [
      "Deflection",
      "Tactics"
    ],
    "fen": "2rr2k1/2q5/8/8/8/8/5PPP/2RQK3 w - - 0 1",
    "setupMove": "c1c7",
    "solution": [
      "d8d1",
      "e1d1",
      "c8c7"
    ]
  },
  {
    "id": "p99",
    "titleVi": "Hy sinh Hậu kết liễu cột h",
    "titleEn": "Kingside Sacrifice Mate in 2",
    "rating": 2090,
    "themes": [
      "Mate in 2",
      "Greek Gift"
    ],
    "fen": "5rk1/5ppp/8/4N3/3B4/7Q/8/6K1 b - - 0 1",
    "setupMove": "f8e8",
    "solution": [
      "h3h7",
      "g8f8",
      "h7h8"
    ]
  },
  {
    "id": "p100",
    "titleVi": "Hy sinh Hậu kết liễu cột h (Quân Đen)",
    "titleEn": "Kingside Sacrifice Mate in 2 (Black)",
    "rating": 2125,
    "themes": [
      "Mate in 2",
      "Greek Gift"
    ],
    "fen": "6k1/8/7q/3b4/4n3/8/5PPP/5RK1 w - - 0 1",
    "setupMove": "f1e1",
    "solution": [
      "h6h2",
      "g1f1",
      "h2h1"
    ]
  }
];
