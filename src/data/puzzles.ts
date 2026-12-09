import type { PuzzleItem } from '../types/chess';

/**
 * 200 chess.js verified unique tactical puzzles (600 - 2460 Elo).
 * Zero duplicate positions, zero color-mirrored clones, full White & Black coverage.
 * `fen`: position BEFORE opponent's `setupMove` is played.
 * `setupMove`: opponent's last move (UCI), animated automatically when puzzle loads.
 * `solution`: alternating player-opponent-player UCI moves starting and ending with the player.
 */
export const PUZZLES: PuzzleItem[] = [
  {
    "id": "p1",
    "titleVi": "Chiếu hết Cầu vai (Epaulette Mate)",
    "titleEn": "Epaulette Checkmate",
    "rating": 615,
    "themes": [
      "Mate in 1",
      "Queen"
    ],
    "fen": "2r1kr2/p7/8/8/2Q5/8/5PPP/6K1 b - - 0 1",
    "setupMove": "c8d8",
    "solution": [
      "c4e6"
    ]
  },
  {
    "id": "p2",
    "titleVi": "Chiếu hết Bẫy F2 kinh điển (Fools Trap)",
    "titleEn": "Fools Mate Diagonal Strike",
    "rating": 640,
    "themes": [
      "Mate in 1",
      "Queen"
    ],
    "fen": "rnbqkbnr/pppp1ppp/8/4p3/8/5PP1/PPPPP2P/RNBQKBNR w - - 0 2",
    "setupMove": "g3g4",
    "solution": [
      "d8h4"
    ]
  },
  {
    "id": "p3",
    "titleVi": "Chiếu hết Kéo đúp (Dovetail Mate)",
    "titleEn": "Dovetail Checkmate",
    "rating": 665,
    "themes": [
      "Mate in 1",
      "Queen"
    ],
    "fen": "r7/pk5p/8/3P4/8/2Q5/8/6K1 b - - 0 1",
    "setupMove": "a8b8",
    "solution": [
      "c3c6"
    ]
  },
  {
    "id": "p4",
    "titleVi": "Đột phá hàng cuối (Trắng #10)",
    "titleEn": "White Back Rank Breakthrough #10",
    "rating": 670,
    "themes": [
      "Mate in 1",
      "Back Rank",
      "Queen"
    ],
    "fen": "5k2/p3ppp1/8/8/8/3Q4/1P1R4/1K6 b - - 0 1",
    "setupMove": "a7a6",
    "solution": [
      "d3d8"
    ]
  },
  {
    "id": "p5",
    "titleVi": "Chiếu hết Nhà hát Opera (Opera Mate)",
    "titleEn": "Opera Checkmate Pattern",
    "rating": 685,
    "themes": [
      "Mate in 1",
      "Rook",
      "Bishop"
    ],
    "fen": "3k4/p4p2/8/6B1/8/8/8/3R2K1 b - - 0 1",
    "setupMove": "d8e8",
    "solution": [
      "d1d8"
    ]
  },
  {
    "id": "p6",
    "titleVi": "Chiếu hết Lưỡi câu (Hook Mate)",
    "titleEn": "Hook Mate Pattern",
    "rating": 700,
    "themes": [
      "Mate in 1",
      "Rook",
      "Knight"
    ],
    "fen": "7r/p3n2k/8/5N2/4P3/8/6R1/6K1 b - - 0 1",
    "setupMove": "e7g8",
    "solution": [
      "g2g7"
    ]
  },
  {
    "id": "p7",
    "titleVi": "Đột phá hàng cuối (Trắng #1)",
    "titleEn": "White Back Rank Breakthrough #1",
    "rating": 705,
    "themes": [
      "Mate in 1",
      "Back Rank",
      "Queen"
    ],
    "fen": "1k6/ppp4p/8/8/8/3Q4/3R2P1/6K1 b - - 0 1",
    "setupMove": "h7h6",
    "solution": [
      "d3d8"
    ]
  },
  {
    "id": "p8",
    "titleVi": "Đột phá hàng cuối (Trắng #11)",
    "titleEn": "White Back Rank Breakthrough #11",
    "rating": 705,
    "themes": [
      "Mate in 1",
      "Back Rank",
      "Queen"
    ],
    "fen": "6k1/p4ppp/8/8/8/1Q6/1R6/1K6 b - - 0 1",
    "setupMove": "a7a6",
    "solution": [
      "b3b8"
    ]
  },
  {
    "id": "p9",
    "titleVi": "Đòn kết liễu trực diện (Đen #224)",
    "titleEn": "Black Direct Finishing Strike #224 (Mate in 1)",
    "rating": 710,
    "themes": [
      "Mate in 1",
      "Battery"
    ],
    "fen": "1k6/r7/8/6b1/6q1/8/2PPP2P/3K1R2 w - - 0 1",
    "setupMove": "h2h3",
    "solution": [
      "a7a1"
    ]
  },
  {
    "id": "p10",
    "titleVi": "Chiếu hết Ngạt thở góc bàn (Philidor Pin)",
    "titleEn": "Corner Smothered Pin Mate",
    "rating": 715,
    "themes": [
      "Mate in 1",
      "Smothered Mate",
      "Knight"
    ],
    "fen": "5r1k/p5pp/8/4N3/8/2B5/8/6K1 b - - 0 1",
    "setupMove": "f8g8",
    "solution": [
      "e5f7"
    ]
  },
  {
    "id": "p11",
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
    "id": "p12",
    "titleVi": "Đột phá hàng cuối (Trắng #12)",
    "titleEn": "White Back Rank Breakthrough #12",
    "rating": 740,
    "themes": [
      "Mate in 1",
      "Back Rank",
      "Queen"
    ],
    "fen": "6k1/p4ppp/8/8/8/3Q4/1P1R4/1K6 b - - 0 1",
    "setupMove": "a7a6",
    "solution": [
      "d3d8"
    ]
  },
  {
    "id": "p13",
    "titleVi": "Đòn kết liễu trực diện (Trắng #225)",
    "titleEn": "White Direct Finishing Strike #225 (Mate in 1)",
    "rating": 745,
    "themes": [
      "Mate in 1",
      "Battery"
    ],
    "fen": "3k1r2/2ppp2p/8/8/6B1/4Q3/R7/1K6 b - - 0 1",
    "setupMove": "h7h6",
    "solution": [
      "a2a8"
    ]
  },
  {
    "id": "p14",
    "titleVi": "Chiếu hết Bẫy khai cuộc Légal (Legals Mate)",
    "titleEn": "Legals Trap Finale Checkmate",
    "rating": 760,
    "themes": [
      "Mate in 1",
      "Bishop",
      "Knight"
    ],
    "fen": "r2q1bnr/ppppkBpp/8/4N3/4P3/2N5/PPPP1PPP/R2bK2R b - - 0 7",
    "setupMove": "d7d6",
    "solution": [
      "c3d5"
    ]
  },
  {
    "id": "p15",
    "titleVi": "Đòn kết thúc cánh thành (Trắng #238)",
    "titleEn": "White Wing Checkmate #238",
    "rating": 760,
    "themes": [
      "Mate in 1",
      "Queen",
      "Knight"
    ],
    "fen": "1k6/1pp3p1/3N4/8/3Q4/8/6PR/6K1 b - - 0 1",
    "setupMove": "g7g6",
    "solution": [
      "h2h8"
    ]
  },
  {
    "id": "p16",
    "titleVi": "Chiếu hết Đôi Tượng khóa góc (Two Bishops)",
    "titleEn": "Two Bishops Corner Mate",
    "rating": 775,
    "themes": [
      "Mate in 1",
      "Bishop",
      "Bishops"
    ],
    "fen": "6k1/p7/6K1/8/8/8/B7/4B3 b - - 0 1",
    "setupMove": "g8h8",
    "solution": [
      "e1c3"
    ]
  },
  {
    "id": "p17",
    "titleVi": "Đột phá hàng cuối (Trắng #3)",
    "titleEn": "White Back Rank Breakthrough #3",
    "rating": 775,
    "themes": [
      "Mate in 1",
      "Back Rank",
      "Queen"
    ],
    "fen": "1k6/ppp4p/8/8/8/5Q2/5RP1/6K1 b - - 0 1",
    "setupMove": "h7h6",
    "solution": [
      "f3f8"
    ]
  },
  {
    "id": "p18",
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
    "id": "p19",
    "titleVi": "Chĩa đôi Mã bắt Hậu (Trắng #48)",
    "titleEn": "White Knight Fork Wins Queen #48",
    "rating": 780,
    "themes": [
      "Fork",
      "Knight"
    ],
    "fen": "1N6/6p1/1q6/2k5/8/8/6PP/7K b - - 0 1",
    "setupMove": "g7g6",
    "solution": [
      "b8d7",
      "c5b5",
      "d7b6"
    ]
  },
  {
    "id": "p20",
    "titleVi": "Chĩa đôi Mã bắt Hậu (Trắng #64)",
    "titleEn": "White Knight Fork Wins Queen #64",
    "rating": 780,
    "themes": [
      "Fork",
      "Knight"
    ],
    "fen": "4k3/1p6/4N3/7q/8/8/PP6/K7 b - - 0 1",
    "setupMove": "b7b6",
    "solution": [
      "e6g7",
      "e8d8",
      "g7h5"
    ]
  },
  {
    "id": "p21",
    "titleVi": "Chĩa đôi Mã bắt Hậu (Đen #80)",
    "titleEn": "Black Knight Fork Wins Queen #80",
    "rating": 780,
    "themes": [
      "Fork",
      "Knight"
    ],
    "fen": "7k/6pp/8/1K3Q2/8/8/2n3P1/8 w - - 0 1",
    "setupMove": "g2g3",
    "solution": [
      "c2d4",
      "b5a5",
      "d4f5"
    ]
  },
  {
    "id": "p22",
    "titleVi": "Chĩa đôi Mã bắt Hậu (Đen #96)",
    "titleEn": "Black Knight Fork Wins Queen #96",
    "rating": 780,
    "themes": [
      "Fork",
      "Knight"
    ],
    "fen": "k7/pp6/8/4n3/8/4Q3/1P3K2/8 w - - 0 1",
    "setupMove": "b2b3",
    "solution": [
      "e5g4",
      "f2e2",
      "g4e3"
    ]
  },
  {
    "id": "p23",
    "titleVi": "Đòn kết liễu trực diện (Trắng #226)",
    "titleEn": "White Direct Finishing Strike #226 (Mate in 1)",
    "rating": 780,
    "themes": [
      "Mate in 1",
      "Battery"
    ],
    "fen": "4k1r1/p2p1p2/8/7Q/7B/8/1R6/2K5 b - - 0 1",
    "setupMove": "a7a6",
    "solution": [
      "b2b8"
    ]
  },
  {
    "id": "p24",
    "titleVi": "Đòn kết thúc cánh thành (Đen #281)",
    "titleEn": "Black Wing Checkmate #281",
    "rating": 795,
    "themes": [
      "Mate in 1",
      "Queen",
      "Knight"
    ],
    "fen": "6k1/6pr/8/3q4/3n4/8/1PP3P1/1K6 w - - 0 1",
    "setupMove": "g2g3",
    "solution": [
      "h7h1"
    ]
  },
  {
    "id": "p25",
    "titleVi": "Đòn kết liễu trực diện (Đen #227)",
    "titleEn": "Black Direct Finishing Strike #227 (Mate in 1)",
    "rating": 815,
    "themes": [
      "Mate in 1",
      "Battery"
    ],
    "fen": "2k5/1r6/8/7b/7q/8/P2PPP2/4K1R1 w - - 0 1",
    "setupMove": "a2a3",
    "solution": [
      "b7b1"
    ]
  },
  {
    "id": "p26",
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
    "id": "p27",
    "titleVi": "Chĩa đôi Mã bắt Xe (Trắng #49)",
    "titleEn": "White Knight Fork Wins Rook #49",
    "rating": 820,
    "themes": [
      "Fork",
      "Knight"
    ],
    "fen": "1r6/1p6/5N2/4k3/8/8/PP6/K7 b - - 0 1",
    "setupMove": "b7b6",
    "solution": [
      "f6d7",
      "e5d5",
      "d7b8"
    ]
  },
  {
    "id": "p28",
    "titleVi": "Chĩa đôi Mã bắt Hậu (Đen #65)",
    "titleEn": "Black Knight Fork Wins Queen #65",
    "rating": 820,
    "themes": [
      "Fork",
      "Knight"
    ],
    "fen": "7k/6pp/8/8/n1K5/3Q4/6P1/8 w - - 0 1",
    "setupMove": "g2g3",
    "solution": [
      "a4b2",
      "c4b4",
      "b2d3"
    ]
  },
  {
    "id": "p29",
    "titleVi": "Chĩa đôi Mã bắt Xe (Đen #81)",
    "titleEn": "Black Knight Fork Wins Rook #81",
    "rating": 820,
    "themes": [
      "Fork",
      "Knight"
    ],
    "fen": "k7/pp6/8/8/8/5K2/1PR1n3/8 w - - 0 1",
    "setupMove": "b2b3",
    "solution": [
      "e2d4",
      "f3e3",
      "d4c2"
    ]
  },
  {
    "id": "p30",
    "titleVi": "Chĩa đôi Mã bắt Xe (Đen #97)",
    "titleEn": "Black Knight Fork Wins Rook #97",
    "rating": 820,
    "themes": [
      "Fork",
      "Knight"
    ],
    "fen": "k7/pp6/8/4R3/8/8/1P3n1K/8 w - - 0 1",
    "setupMove": "b2b3",
    "solution": [
      "f2g4",
      "h2g2",
      "g4e5"
    ]
  },
  {
    "id": "p31",
    "titleVi": "Chiếu hết Chéo dài Đen (Long Diagonal)",
    "titleEn": "Black Queen & Bishop Diagonal Mate",
    "rating": 825,
    "themes": [
      "Mate in 1",
      "Battery",
      "Queen"
    ],
    "fen": "6k1/pb3ppp/2q5/8/8/8/PB3PPP/5RK1 w - - 0 1",
    "setupMove": "a2a3",
    "solution": [
      "c6g2"
    ]
  },
  {
    "id": "p32",
    "titleVi": "Chĩa đôi Mã Đen bắt Xe tại c2",
    "titleEn": "Black Knight Fork Winning Rook C2",
    "rating": 830,
    "themes": [
      "Fork",
      "Knight"
    ],
    "fen": "6k1/5ppp/8/8/1n6/8/P4PPP/1R2K3 w - - 0 1",
    "setupMove": "b1a1",
    "solution": [
      "b4c2",
      "e1d1",
      "c2a1"
    ]
  },
  {
    "id": "p33",
    "titleVi": "Đẩy Tốt phong cấp chiếu hết (Trắng #210)",
    "titleEn": "White Pawn Promotion Mate #210",
    "rating": 840,
    "themes": [
      "Mate in 1",
      "Promotion",
      "Endgame"
    ],
    "fen": "4k3/2P1pp1p/8/8/8/8/8/6K1 b - - 0 1",
    "setupMove": "h7h6",
    "solution": [
      "c7c8q"
    ]
  },
  {
    "id": "p34",
    "titleVi": "Đột phá hàng cuối (Trắng #5)",
    "titleEn": "White Back Rank Breakthrough #5",
    "rating": 845,
    "themes": [
      "Mate in 1",
      "Back Rank",
      "Queen"
    ],
    "fen": "1rk5/1ppp3p/8/8/8/Q7/R5P1/6K1 b - - 0 1",
    "setupMove": "h7h6",
    "solution": [
      "a3f8"
    ]
  },
  {
    "id": "p35",
    "titleVi": "Chiếu hết Hậu & Mã góc Vua (Trắng H7)",
    "titleEn": "Kingside Queen & Knight H7 Mate",
    "rating": 860,
    "themes": [
      "Mate in 1",
      "Queen",
      "Knight"
    ],
    "fen": "5r1k/p4p1p/5N2/8/8/7Q/5PPP/6K1 b - - 0 1",
    "setupMove": "a7a6",
    "solution": [
      "h3h7"
    ]
  },
  {
    "id": "p36",
    "titleVi": "Chĩa đôi Mã bắt Hậu (Trắng #50)",
    "titleEn": "White Knight Fork Wins Queen #50",
    "rating": 860,
    "themes": [
      "Fork",
      "Knight"
    ],
    "fen": "8/1p3q2/6k1/8/2N5/8/PP6/K7 b - - 0 1",
    "setupMove": "b7b6",
    "solution": [
      "c4e5",
      "g6f6",
      "e5f7"
    ]
  },
  {
    "id": "p37",
    "titleVi": "Chĩa đôi Mã bắt Xe (Đen #66)",
    "titleEn": "Black Knight Fork Wins Rook #66",
    "rating": 860,
    "themes": [
      "Fork",
      "Knight"
    ],
    "fen": "7k/6pp/8/8/R1n5/8/6P1/3K4 w - - 0 1",
    "setupMove": "g2g3",
    "solution": [
      "c4b2",
      "d1c1",
      "b2a4"
    ]
  },
  {
    "id": "p38",
    "titleVi": "Chĩa đôi Mã bắt Hậu (Đen #82)",
    "titleEn": "Black Knight Fork Wins Queen #82",
    "rating": 860,
    "themes": [
      "Fork",
      "Knight"
    ],
    "fen": "7k/6pp/8/8/8/6n1/5Q2/2K5 w - - 0 1",
    "setupMove": "f2g1",
    "solution": [
      "g3e2",
      "c1b1",
      "e2g1"
    ]
  },
  {
    "id": "p39",
    "titleVi": "Mã nhảy chĩa đôi thắng Xe #336",
    "titleEn": "Black Knight Tactic Wins Rook #336",
    "rating": 860,
    "themes": [
      "Fork",
      "Knight"
    ],
    "fen": "7k/6pp/8/8/2K5/6P1/5R2/3n4 w - - 0 1",
    "setupMove": "f2g2",
    "solution": [
      "d1e3",
      "c4b4",
      "e3g2"
    ]
  },
  {
    "id": "p40",
    "titleVi": "Chiếu hết Anastasia tức thì",
    "titleEn": "Anastasia Instant Mate",
    "rating": 870,
    "themes": [
      "Mate in 1",
      "Knight & Rook"
    ],
    "fen": "7k/p3N1p1/8/8/8/R7/5PPP/6K1 b - - 0 1",
    "setupMove": "h8h7",
    "solution": [
      "a3h3"
    ]
  },
  {
    "id": "p41",
    "titleVi": "Đòn kết liễu trực diện (Trắng #229)",
    "titleEn": "White Direct Finishing Strike #229 (Mate in 1)",
    "rating": 885,
    "themes": [
      "Mate in 1",
      "Battery"
    ],
    "fen": "r5k1/2p2ppp/8/8/QB6/8/3R4/4K3 b - - 0 1",
    "setupMove": "c7c6",
    "solution": [
      "a4a8"
    ]
  },
  {
    "id": "p42",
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
    "id": "p43",
    "titleVi": "Chĩa đôi Mã bắt Xe (Trắng #51)",
    "titleEn": "White Knight Fork Wins Rook #51",
    "rating": 900,
    "themes": [
      "Fork",
      "Knight"
    ],
    "fen": "8/3k2p1/2N5/8/2r5/8/6PP/7K b - - 0 1",
    "setupMove": "g7g6",
    "solution": [
      "c6e5",
      "d7c7",
      "e5c4"
    ]
  },
  {
    "id": "p44",
    "titleVi": "Chĩa đôi Mã bắt Hậu (Đen #67)",
    "titleEn": "Black Knight Fork Wins Queen #67",
    "rating": 900,
    "themes": [
      "Fork",
      "Knight"
    ],
    "fen": "7k/6pp/8/8/3n4/8/3Q2P1/2K5 w - - 0 1",
    "setupMove": "g2g3",
    "solution": [
      "d4b3",
      "c1b1",
      "b3d2"
    ]
  },
  {
    "id": "p45",
    "titleVi": "Chĩa đôi Mã bắt Xe (Đen #83)",
    "titleEn": "Black Knight Fork Wins Rook #83",
    "rating": 900,
    "themes": [
      "Fork",
      "Knight"
    ],
    "fen": "7k/6pp/8/8/3n4/2K2R2/8/8 w - - 0 1",
    "setupMove": "f3g3",
    "solution": [
      "d4e2",
      "c3b3",
      "e2g3"
    ]
  },
  {
    "id": "p46",
    "titleVi": "Mã nhảy chĩa đôi thắng Hậu #337",
    "titleEn": "White Knight Tactic Wins Queen #337",
    "rating": 900,
    "themes": [
      "Fork",
      "Knight"
    ],
    "fen": "8/1pN5/5q2/8/5k2/8/PP6/K7 b - - 0 1",
    "setupMove": "b7b6",
    "solution": [
      "c7d5",
      "f4e4",
      "d5f6"
    ]
  },
  {
    "id": "p47",
    "titleVi": "Mã nhảy chĩa đôi Hậu & Vua #532",
    "titleEn": "Black Center Knight Fork #532",
    "rating": 900,
    "themes": [
      "Fork",
      "Knight",
      "Tactics"
    ],
    "fen": "7k/6pp/2K5/3Q4/8/8/n5P1/8 w - - 0 1",
    "setupMove": "g2g3",
    "solution": [
      "a2b4",
      "c6b6",
      "b4d5"
    ]
  },
  {
    "id": "p48",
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
    "id": "p49",
    "titleVi": "Chiếu hết Xe & Mã hàng cuối (Đen)",
    "titleEn": "Black Rook & Knight 1st Rank Mate",
    "rating": 910,
    "themes": [
      "Mate in 1",
      "Rook",
      "Knight"
    ],
    "fen": "6k1/5ppp/8/8/8/5n2/P3r1PP/7K w - - 0 1",
    "setupMove": "a2a3",
    "solution": [
      "e2e1"
    ]
  },
  {
    "id": "p50",
    "titleVi": "Đẩy Tốt phong cấp chiếu hết (Trắng #212)",
    "titleEn": "White Pawn Promotion Mate #212",
    "rating": 910,
    "themes": [
      "Mate in 1",
      "Promotion",
      "Endgame"
    ],
    "fen": "5k2/3P1ppp/8/8/8/8/8/6K1 b - - 0 1",
    "setupMove": "h7h6",
    "solution": [
      "d7d8q"
    ]
  },
  {
    "id": "p51",
    "titleVi": "Đột phá hàng cuối (Trắng #7)",
    "titleEn": "White Back Rank Breakthrough #7",
    "rating": 915,
    "themes": [
      "Mate in 1",
      "Back Rank",
      "Queen"
    ],
    "fen": "2k5/1ppp3p/8/8/8/5Q2/5RP1/6K1 b - - 0 1",
    "setupMove": "h7h6",
    "solution": [
      "f3f8"
    ]
  },
  {
    "id": "p52",
    "titleVi": "Chĩa đôi Mã Đen bắt Hậu ở góc a1",
    "titleEn": "Black Knight Fork Winning Queen A1",
    "rating": 920,
    "themes": [
      "Fork",
      "Knight"
    ],
    "fen": "6k1/5ppp/8/8/3n4/8/PQ3PPP/4K3 w - - 0 1",
    "setupMove": "b2a1",
    "solution": [
      "d4c2",
      "e1d1",
      "c2a1"
    ]
  },
  {
    "id": "p53",
    "titleVi": "Đòn kết liễu trực diện (Trắng #216)",
    "titleEn": "White Direct Finishing Strike #216 (Mate in 1)",
    "rating": 920,
    "themes": [
      "Mate in 1",
      "Battery"
    ],
    "fen": "k1r5/pp2p3/8/8/2QB4/8/5R2/6K1 b - - 0 1",
    "setupMove": "e7e6",
    "solution": [
      "c4c8"
    ]
  },
  {
    "id": "p54",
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
    "id": "p55",
    "titleVi": "Chiếu hết Hậu & Mã tấn công góc Vua (Đen)",
    "titleEn": "Black Queen & Knight Flank Mate",
    "rating": 935,
    "themes": [
      "Mate in 1",
      "Queen",
      "Knight"
    ],
    "fen": "6k1/5ppp/8/8/7q/5n2/P5PP/6RK w - - 0 1",
    "setupMove": "a2a3",
    "solution": [
      "h4h2"
    ]
  },
  {
    "id": "p56",
    "titleVi": "Chĩa đôi Mã bắt Hậu (Trắng #52)",
    "titleEn": "White Knight Fork Wins Queen #52",
    "rating": 940,
    "themes": [
      "Fork",
      "Knight"
    ],
    "fen": "3N4/1p6/8/6k1/3q4/8/PP6/K7 b - - 0 1",
    "setupMove": "b7b6",
    "solution": [
      "d8e6",
      "g5f5",
      "e6d4"
    ]
  },
  {
    "id": "p57",
    "titleVi": "Chĩa đôi Mã bắt Hậu (Đen #68)",
    "titleEn": "Black Knight Fork Wins Queen #68",
    "rating": 940,
    "themes": [
      "Fork",
      "Knight"
    ],
    "fen": "7k/6pp/8/3K4/8/3n4/2Q3P1/8 w - - 0 1",
    "setupMove": "g2g3",
    "solution": [
      "d3b4",
      "d5c5",
      "b4c2"
    ]
  },
  {
    "id": "p58",
    "titleVi": "Chĩa đôi Mã bắt Hậu (Đen #84)",
    "titleEn": "Black Knight Fork Wins Queen #84",
    "rating": 940,
    "themes": [
      "Fork",
      "Knight"
    ],
    "fen": "k7/pp6/8/5K2/2Q5/8/1P4n1/8 w - - 0 1",
    "setupMove": "b2b3",
    "solution": [
      "g2e3",
      "f5e5",
      "e3c4"
    ]
  },
  {
    "id": "p59",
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
    "id": "p60",
    "titleVi": "Đòn kết liễu trực diện (Trắng #231)",
    "titleEn": "White Direct Finishing Strike #231 (Mate in 1)",
    "rating": 955,
    "themes": [
      "Mate in 1",
      "Battery"
    ],
    "fen": "1r5k/3p2pp/8/8/1QB5/8/4R3/5K2 b - - 0 1",
    "setupMove": "d7d6",
    "solution": [
      "b4b8"
    ]
  },
  {
    "id": "p61",
    "titleVi": "Chiếu hết Song Mã kẹp góc (Two Knights)",
    "titleEn": "Two Knights Corner Checkmate",
    "rating": 970,
    "themes": [
      "Mate in 1",
      "Knight"
    ],
    "fen": "6k1/p5p1/5NK1/4N3/8/8/8/8 b - - 0 1",
    "setupMove": "g8h8",
    "solution": [
      "e5f7"
    ]
  },
  {
    "id": "p62",
    "titleVi": "Chĩa đôi Hậu chiếu bắt quân (Trắng #99)",
    "titleEn": "White Queen Double Attack Check #99",
    "rating": 970,
    "themes": [
      "Fork",
      "Queen"
    ],
    "fen": "8/1p6/8/8/1b4k1/4Q3/PP6/K7 b - - 0 1",
    "setupMove": "b7b6",
    "solution": [
      "e3d4",
      "g4f3",
      "d4b4"
    ]
  },
  {
    "id": "p63",
    "titleVi": "Chĩa đôi Mã bắt Hậu (Trắng #37)",
    "titleEn": "White Knight Fork Wins Queen #37",
    "rating": 980,
    "themes": [
      "Fork",
      "Knight"
    ],
    "fen": "8/k5p1/3N4/8/3q4/8/6PP/7K b - - 0 1",
    "setupMove": "g7g6",
    "solution": [
      "d6b5",
      "a7a6",
      "b5d4"
    ]
  },
  {
    "id": "p64",
    "titleVi": "Chĩa đôi Mã bắt Xe (Trắng #53)",
    "titleEn": "White Knight Fork Wins Rook #53",
    "rating": 980,
    "themes": [
      "Fork",
      "Knight"
    ],
    "fen": "3r4/1p4k1/8/8/5N2/8/PP6/K7 b - - 0 1",
    "setupMove": "b7b6",
    "solution": [
      "f4e6",
      "g7f7",
      "e6d8"
    ]
  },
  {
    "id": "p65",
    "titleVi": "Chĩa đôi Mã bắt Xe (Đen #69)",
    "titleEn": "Black Knight Fork Wins Rook #69",
    "rating": 980,
    "themes": [
      "Fork",
      "Knight"
    ],
    "fen": "7k/6pp/8/3n4/8/3R4/K5P1/8 w - - 0 1",
    "setupMove": "g2g3",
    "solution": [
      "d5b4",
      "a2a1",
      "b4d3"
    ]
  },
  {
    "id": "p66",
    "titleVi": "Chĩa đôi Mã bắt Xe (Đen #85)",
    "titleEn": "Black Knight Fork Wins Rook #85",
    "rating": 980,
    "themes": [
      "Fork",
      "Knight"
    ],
    "fen": "7k/6pp/8/8/6n1/6P1/2K2R2/8 w - - 0 1",
    "setupMove": "f2g2",
    "solution": [
      "g4e3",
      "c2b2",
      "e3g2"
    ]
  },
  {
    "id": "p67",
    "titleVi": "Đẩy Tốt phong cấp chiếu hết (Trắng #214)",
    "titleEn": "White Pawn Promotion Mate #214",
    "rating": 980,
    "themes": [
      "Mate in 1",
      "Promotion",
      "Endgame"
    ],
    "fen": "6k1/p3P1pp/8/8/8/8/8/1K6 b - - 0 1",
    "setupMove": "a7a6",
    "solution": [
      "e7e8q"
    ]
  },
  {
    "id": "p68",
    "titleVi": "Đột phá hàng cuối (Trắng #9)",
    "titleEn": "White Back Rank Breakthrough #9",
    "rating": 985,
    "themes": [
      "Mate in 1",
      "Back Rank",
      "Queen"
    ],
    "fen": "5k2/p3ppp1/8/8/8/1Q6/1R6/1K6 b - - 0 1",
    "setupMove": "a7a6",
    "solution": [
      "b3b8"
    ]
  },
  {
    "id": "p69",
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
    "id": "p70",
    "titleVi": "Chiếu hết Boden tức thì (Boden 1 nước)",
    "titleEn": "Instant Bodens Checkmate",
    "rating": 990,
    "themes": [
      "Mate in 1",
      "Bishop",
      "Bishops"
    ],
    "fen": "2kr4/p1pn3p/8/8/8/6B1/8/2K2B2 b - - 0 1",
    "setupMove": "c7c6",
    "solution": [
      "f1a6"
    ]
  },
  {
    "id": "p71",
    "titleVi": "Đòn kết liễu trực diện (Trắng #218)",
    "titleEn": "White Direct Finishing Strike #218 (Mate in 1)",
    "rating": 990,
    "themes": [
      "Mate in 1",
      "Battery"
    ],
    "fen": "1k1r4/ppp2p2/8/8/3QB3/8/6R1/7K b - - 0 1",
    "setupMove": "f7f6",
    "solution": [
      "d4d8"
    ]
  },
  {
    "id": "p72",
    "titleVi": "Chĩa đôi Mã bắt Hậu (Trắng #38)",
    "titleEn": "White Knight Fork Wins Queen #38",
    "rating": 1020,
    "themes": [
      "Fork",
      "Knight"
    ],
    "fen": "q7/3k2p1/8/8/2N5/8/6PP/7K b - - 0 1",
    "setupMove": "g7g6",
    "solution": [
      "c4b6",
      "d7c7",
      "b6a8"
    ]
  },
  {
    "id": "p73",
    "titleVi": "Chĩa đôi Mã bắt Hậu (Trắng #54)",
    "titleEn": "White Knight Fork Wins Queen #54",
    "rating": 1020,
    "themes": [
      "Fork",
      "Knight"
    ],
    "fen": "2q5/1p6/6N1/5k2/8/8/PP6/K7 b - - 0 1",
    "setupMove": "b7b6",
    "solution": [
      "g6e7",
      "f5e5",
      "e7c8"
    ]
  },
  {
    "id": "p74",
    "titleVi": "Chĩa đôi Mã bắt Hậu (Đen #70)",
    "titleEn": "Black Knight Fork Wins Queen #70",
    "rating": 1020,
    "themes": [
      "Fork",
      "Knight"
    ],
    "fen": "7k/6pp/8/8/1K6/n7/6P1/Q7 w - - 0 1",
    "setupMove": "g2g3",
    "solution": [
      "a3c2",
      "b4a4",
      "c2a1"
    ]
  },
  {
    "id": "p75",
    "titleVi": "Chĩa đôi Mã bắt Hậu (Đen #86)",
    "titleEn": "Black Knight Fork Wins Queen #86",
    "rating": 1020,
    "themes": [
      "Fork",
      "Knight"
    ],
    "fen": "k7/pp6/8/8/8/6K1/1P1Q1n2/8 w - - 0 1",
    "setupMove": "b2b3",
    "solution": [
      "f2e4",
      "g3f3",
      "e4d2"
    ]
  },
  {
    "id": "p76",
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
    "id": "p77",
    "titleVi": "Đẩy Tốt phong cấp chiếu hết (Trắng #206)",
    "titleEn": "White Pawn Promotion Mate #206",
    "rating": 1050,
    "themes": [
      "Mate in 1",
      "Promotion",
      "Endgame"
    ],
    "fen": "2k5/P1pp3p/8/8/8/8/8/6K1 b - - 0 1",
    "setupMove": "h7h6",
    "solution": [
      "a7a8q"
    ]
  },
  {
    "id": "p78",
    "titleVi": "Chĩa đôi Mã bắt Hậu (Trắng #39)",
    "titleEn": "White Knight Fork Wins Queen #39",
    "rating": 1060,
    "themes": [
      "Fork",
      "Knight"
    ],
    "fen": "8/6p1/3k4/q1N5/8/8/6PP/7K b - - 0 1",
    "setupMove": "g7g6",
    "solution": [
      "c5b7",
      "d6c6",
      "b7a5"
    ]
  },
  {
    "id": "p79",
    "titleVi": "Chĩa đôi Mã bắt Xe (Trắng #55)",
    "titleEn": "White Knight Fork Wins Rook #55",
    "rating": 1060,
    "themes": [
      "Fork",
      "Knight"
    ],
    "fen": "6N1/8/2k2r2/8/8/8/6PP/7K b - - 0 1",
    "setupMove": "f6g6",
    "solution": [
      "g8e7",
      "c6b6",
      "e7g6"
    ]
  },
  {
    "id": "p80",
    "titleVi": "Chĩa đôi Mã bắt Xe (Đen #71)",
    "titleEn": "Black Knight Fork Wins Rook #71",
    "rating": 1060,
    "themes": [
      "Fork",
      "Knight"
    ],
    "fen": "7k/6pp/8/8/3K4/R7/6P1/4n3 w - - 0 1",
    "setupMove": "g2g3",
    "solution": [
      "e1c2",
      "d4c4",
      "c2a3"
    ]
  },
  {
    "id": "p81",
    "titleVi": "Chĩa đôi Mã bắt Xe (Đen #87)",
    "titleEn": "Black Knight Fork Wins Rook #87",
    "rating": 1060,
    "themes": [
      "Fork",
      "Knight"
    ],
    "fen": "k7/pp6/8/6K1/8/2n5/1P3R2/8 w - - 0 1",
    "setupMove": "b2b3",
    "solution": [
      "c3e4",
      "g5f5",
      "e4f2"
    ]
  },
  {
    "id": "p82",
    "titleVi": "Đòn kết liễu trực diện (Trắng #220)",
    "titleEn": "White Direct Finishing Strike #220 (Mate in 1)",
    "rating": 1060,
    "themes": [
      "Mate in 1",
      "Battery"
    ],
    "fen": "2k1r3/1ppp2p1/8/8/4QB2/8/7R/K7 b - - 0 1",
    "setupMove": "g7g6",
    "solution": [
      "e4e8"
    ]
  },
  {
    "id": "p83",
    "titleVi": "Mã nhảy chĩa đôi thắng Hậu #341",
    "titleEn": "White Knight Tactic Wins Queen #341",
    "rating": 1060,
    "themes": [
      "Fork",
      "Knight"
    ],
    "fen": "6q1/1p1N4/8/8/6k1/8/PP6/K7 b - - 0 1",
    "setupMove": "b7b6",
    "solution": [
      "d7f6",
      "g4f4",
      "f6g8"
    ]
  },
  {
    "id": "p84",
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
    "id": "p85",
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
    "id": "p86",
    "titleVi": "Chĩa đôi Mã bắt Xe (Trắng #40)",
    "titleEn": "White Knight Fork Wins Rook #40",
    "rating": 1100,
    "themes": [
      "Fork",
      "Knight"
    ],
    "fen": "3k4/6p1/3N4/2r5/8/8/6PP/7K b - - 0 1",
    "setupMove": "g7g6",
    "solution": [
      "d6b7",
      "d8c8",
      "b7c5"
    ]
  },
  {
    "id": "p87",
    "titleVi": "Chĩa đôi Mã bắt Hậu (Trắng #56)",
    "titleEn": "White Knight Fork Wins Queen #56",
    "rating": 1100,
    "themes": [
      "Fork",
      "Knight"
    ],
    "fen": "8/1p2k3/3N4/8/3q4/8/PP6/K7 b - - 0 1",
    "setupMove": "b7b6",
    "solution": [
      "d6f5",
      "e7d7",
      "f5d4"
    ]
  },
  {
    "id": "p88",
    "titleVi": "Chĩa đôi Mã bắt Hậu (Đen #72)",
    "titleEn": "Black Knight Fork Wins Queen #72",
    "rating": 1100,
    "themes": [
      "Fork",
      "Knight"
    ],
    "fen": "7k/6pp/8/1K1Q4/8/8/n5P1/8 w - - 0 1",
    "setupMove": "g2g3",
    "solution": [
      "a2c3",
      "b5a5",
      "c3d5"
    ]
  },
  {
    "id": "p89",
    "titleVi": "Chĩa đôi Mã bắt Hậu (Đen #88)",
    "titleEn": "Black Knight Fork Wins Queen #88",
    "rating": 1100,
    "themes": [
      "Fork",
      "Knight"
    ],
    "fen": "7k/6pp/8/8/4n3/3K3Q/6P1/8 w - - 0 1",
    "setupMove": "g2g3",
    "solution": [
      "e4f2",
      "d3c3",
      "f2h3"
    ]
  },
  {
    "id": "p90",
    "titleVi": "Mã nhảy chĩa đôi thắng Xe #342",
    "titleEn": "Black Knight Tactic Wins Rook #342",
    "rating": 1100,
    "themes": [
      "Fork",
      "Knight"
    ],
    "fen": "k7/pp6/8/5K2/8/8/1PR3n1/8 w - - 0 1",
    "setupMove": "b2b3",
    "solution": [
      "g2e3",
      "f5e5",
      "e3c2"
    ]
  },
  {
    "id": "p91",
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
    "id": "p92",
    "titleVi": "Đòn Xiên Xe cột dọc bắt Xe (Đen #128)",
    "titleEn": "Black Rook File Skewer #128",
    "rating": 1120,
    "themes": [
      "Skewer",
      "Rook"
    ],
    "fen": "k7/pp6/7r/8/5K2/8/1P6/5R2 w - - 0 1",
    "setupMove": "b2b3",
    "solution": [
      "h6f6",
      "f4e4",
      "f6f1"
    ]
  },
  {
    "id": "p93",
    "titleVi": "Đẩy Tốt phong cấp chiếu hết (Trắng #208)",
    "titleEn": "White Pawn Promotion Mate #208",
    "rating": 1120,
    "themes": [
      "Mate in 1",
      "Promotion",
      "Endgame"
    ],
    "fen": "3k4/1P1pp2p/8/8/8/8/8/6K1 b - - 0 1",
    "setupMove": "h7h6",
    "solution": [
      "b7b8q"
    ]
  },
  {
    "id": "p94",
    "titleVi": "Đòn kết liễu trực diện (Trắng #222)",
    "titleEn": "White Direct Finishing Strike #222 (Mate in 1)",
    "rating": 1130,
    "themes": [
      "Mate in 1",
      "Battery"
    ],
    "fen": "3k1r2/2p1p2p/8/6Q1/6B1/8/R7/1K6 b - - 0 1",
    "setupMove": "h7h6",
    "solution": [
      "a2a8"
    ]
  },
  {
    "id": "p95",
    "titleVi": "Chĩa đôi Mã bắt Hậu (Trắng #41)",
    "titleEn": "White Knight Fork Wins Queen #41",
    "rating": 1140,
    "themes": [
      "Fork",
      "Knight"
    ],
    "fen": "8/1N4p1/k3q3/8/8/8/6PP/7K b - - 0 1",
    "setupMove": "g7g6",
    "solution": [
      "b7c5",
      "a6a5",
      "c5e6"
    ]
  },
  {
    "id": "p96",
    "titleVi": "Chĩa đôi Mã bắt Xe (Trắng #57)",
    "titleEn": "White Knight Fork Wins Rook #57",
    "rating": 1140,
    "themes": [
      "Fork",
      "Knight"
    ],
    "fen": "8/1p4k1/3r4/8/7N/8/PP6/K7 b - - 0 1",
    "setupMove": "b7b6",
    "solution": [
      "h4f5",
      "g7f7",
      "f5d6"
    ]
  },
  {
    "id": "p97",
    "titleVi": "Chĩa đôi Mã bắt Xe (Đen #73)",
    "titleEn": "Black Knight Fork Wins Rook #73",
    "rating": 1140,
    "themes": [
      "Fork",
      "Knight"
    ],
    "fen": "7k/6pp/8/8/n7/8/R5P1/3K4 w - - 0 1",
    "setupMove": "g2g3",
    "solution": [
      "a4c3",
      "d1c1",
      "c3a2"
    ]
  },
  {
    "id": "p98",
    "titleVi": "Chĩa đôi Mã bắt Xe (Đen #89)",
    "titleEn": "Black Knight Fork Wins Rook #89",
    "rating": 1140,
    "themes": [
      "Fork",
      "Knight"
    ],
    "fen": "k7/pp6/8/8/4R1n1/8/1P6/7K w - - 0 1",
    "setupMove": "b2b3",
    "solution": [
      "g4f2",
      "h1g1",
      "f2e4"
    ]
  },
  {
    "id": "p99",
    "titleVi": "Mã nhảy chĩa đôi thắng Hậu #327",
    "titleEn": "White Knight Tactic Wins Queen #327",
    "rating": 1140,
    "themes": [
      "Fork",
      "Knight"
    ],
    "fen": "8/6p1/2N5/3q4/8/3k4/6PP/7K b - - 0 1",
    "setupMove": "g7g6",
    "solution": [
      "c6b4",
      "d3c3",
      "b4d5"
    ]
  },
  {
    "id": "p100",
    "titleVi": "Mã nhảy chĩa đôi thắng Hậu #343",
    "titleEn": "White Knight Tactic Wins Queen #343",
    "rating": 1140,
    "themes": [
      "Fork",
      "Knight"
    ],
    "fen": "8/6p1/1q3N2/8/1k6/8/6PP/7K b - - 0 1",
    "setupMove": "g7g6",
    "solution": [
      "f6d5",
      "b4a4",
      "d5b6"
    ]
  },
  {
    "id": "p101",
    "titleVi": "Đòn kết thúc cánh thành (Trắng #235)",
    "titleEn": "White Wing Checkmate #235",
    "rating": 1145,
    "themes": [
      "Mate in 1",
      "Queen",
      "Knight"
    ],
    "fen": "1k6/1pp3p1/3N4/8/3Q4/8/5RP1/6K1 b - - 0 1",
    "setupMove": "g7g6",
    "solution": [
      "f2f8"
    ]
  },
  {
    "id": "p102",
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
    "id": "p103",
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
    "id": "p104",
    "titleVi": "Đòn Xiên Tượng bắt Hậu (Đen #129)",
    "titleEn": "Black Bishop Diagonal Skewer #129",
    "rating": 1160,
    "themes": [
      "Skewer",
      "Bishop"
    ],
    "fen": "7k/6pp/5Q2/8/3K4/b7/6P1/8 w - - 0 1",
    "setupMove": "g2g3",
    "solution": [
      "a3c5",
      "d4c4",
      "g7f6"
    ]
  },
  {
    "id": "p105",
    "titleVi": "Đòn kết liễu trực diện (Đen #223)",
    "titleEn": "Black Direct Finishing Strike #223 (Mate in 1)",
    "rating": 1165,
    "themes": [
      "Mate in 1",
      "Battery"
    ],
    "fen": "1k6/r7/4q3/6b1/8/8/2P1P2P/3K1R2 w - - 0 1",
    "setupMove": "h2h3",
    "solution": [
      "a7a1"
    ]
  },
  {
    "id": "p106",
    "titleVi": "Chĩa đôi Mã bắt Hậu (Trắng #42)",
    "titleEn": "White Knight Fork Wins Queen #42",
    "rating": 1180,
    "themes": [
      "Fork",
      "Knight"
    ],
    "fen": "8/4N1p1/8/k3q3/8/8/6PP/7K b - - 0 1",
    "setupMove": "g7g6",
    "solution": [
      "e7c6",
      "a5a4",
      "c6e5"
    ]
  },
  {
    "id": "p107",
    "titleVi": "Chĩa đôi Mã bắt Hậu (Trắng #58)",
    "titleEn": "White Knight Fork Wins Queen #58",
    "rating": 1180,
    "themes": [
      "Fork",
      "Knight"
    ],
    "fen": "4q3/1p5k/8/8/6N1/8/PP6/K7 b - - 0 1",
    "setupMove": "b7b6",
    "solution": [
      "g4f6",
      "h7g7",
      "f6e8"
    ]
  },
  {
    "id": "p108",
    "titleVi": "Chĩa đôi Mã bắt Hậu (Đen #74)",
    "titleEn": "Black Knight Fork Wins Queen #74",
    "rating": 1180,
    "themes": [
      "Fork",
      "Knight"
    ],
    "fen": "7k/6pp/8/4n3/8/K3Q3/6P1/8 w - - 0 1",
    "setupMove": "g2g3",
    "solution": [
      "e5c4",
      "a3a2",
      "c4e3"
    ]
  },
  {
    "id": "p109",
    "titleVi": "Chĩa đôi Mã bắt Hậu (Đen #90)",
    "titleEn": "Black Knight Fork Wins Queen #90",
    "rating": 1180,
    "themes": [
      "Fork",
      "Knight"
    ],
    "fen": "7k/6pp/8/8/7n/8/3K2PQ/8 w - - 0 1",
    "setupMove": "g2g3",
    "solution": [
      "h4f3",
      "d2c2",
      "f3h2"
    ]
  },
  {
    "id": "p110",
    "titleVi": "Đòn kết thúc cánh thành (Đen #278)",
    "titleEn": "Black Wing Checkmate #278",
    "rating": 1180,
    "themes": [
      "Mate in 1",
      "Queen",
      "Knight"
    ],
    "fen": "6k1/5rp1/8/3q4/3n4/8/1PP3P1/1K6 w - - 0 1",
    "setupMove": "g2g3",
    "solution": [
      "f7f1"
    ]
  },
  {
    "id": "p111",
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
    "id": "p112",
    "titleVi": "Đòn Xiên Xe cột dọc bắt Xe (Trắng #130)",
    "titleEn": "White Rook File Skewer #130",
    "rating": 1200,
    "themes": [
      "Skewer",
      "Rook"
    ],
    "fen": "4r3/1p6/8/4k3/8/6R1/PP6/K7 b - - 0 1",
    "setupMove": "b7b6",
    "solution": [
      "g3e3",
      "e5d5",
      "e3e8"
    ]
  },
  {
    "id": "p113",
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
    "id": "p114",
    "titleVi": "Chĩa đôi Mã bắt Xe (Trắng #43)",
    "titleEn": "White Knight Fork Wins Rook #43",
    "rating": 1220,
    "themes": [
      "Fork",
      "Knight"
    ],
    "fen": "8/k3r1p1/8/8/1N6/8/6PP/7K b - - 0 1",
    "setupMove": "g7g6",
    "solution": [
      "b4c6",
      "a7a6",
      "c6e7"
    ]
  },
  {
    "id": "p115",
    "titleVi": "Chĩa đôi Mã bắt Hậu (Trắng #59)",
    "titleEn": "White Knight Fork Wins Queen #59",
    "rating": 1220,
    "themes": [
      "Fork",
      "Knight"
    ],
    "fen": "7N/6p1/3k3q/8/8/8/6PP/7K b - - 0 1",
    "setupMove": "g7g6",
    "solution": [
      "h8f7",
      "d6c6",
      "f7h6"
    ]
  },
  {
    "id": "p116",
    "titleVi": "Chĩa đôi Mã bắt Xe (Đen #75)",
    "titleEn": "Black Knight Fork Wins Rook #75",
    "rating": 1220,
    "themes": [
      "Fork",
      "Knight"
    ],
    "fen": "7k/6pp/8/K3R3/8/8/1n4P1/8 w - - 0 1",
    "setupMove": "g2g3",
    "solution": [
      "b2c4",
      "a5a4",
      "c4e5"
    ]
  },
  {
    "id": "p117",
    "titleVi": "Chĩa đôi Mã bắt Hậu (Đen #91)",
    "titleEn": "Black Knight Fork Wins Queen #91",
    "rating": 1220,
    "themes": [
      "Fork",
      "Knight"
    ],
    "fen": "k7/pp6/8/7K/8/3n4/1P4Q1/8 w - - 0 1",
    "setupMove": "b2b3",
    "solution": [
      "d3f4",
      "h5g5",
      "f4g2"
    ]
  },
  {
    "id": "p118",
    "titleVi": "Mã nhảy chĩa đôi thắng Hậu #329",
    "titleEn": "White Knight Tactic Wins Queen #329",
    "rating": 1220,
    "themes": [
      "Fork",
      "Knight"
    ],
    "fen": "4N3/1p5q/8/7k/8/8/PP6/K7 b - - 0 1",
    "setupMove": "b7b6",
    "solution": [
      "e8f6",
      "h5g5",
      "f6h7"
    ]
  },
  {
    "id": "p119",
    "titleVi": "Đòn Chiếu lộ bắt Hậu bằng Mã & Xe",
    "titleEn": "Discovered Check Knight Wins Queen",
    "rating": 1240,
    "themes": [
      "Discovered Attack",
      "Knight"
    ],
    "fen": "3k4/p4pq1/3N4/8/8/8/8/3R2K1 b - - 0 1",
    "setupMove": "g7h8",
    "solution": [
      "d6f7",
      "d8c8",
      "f7h8"
    ]
  },
  {
    "id": "p120",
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
    "id": "p121",
    "titleVi": "Chĩa đôi Mã bắt Hậu (Trắng #44)",
    "titleEn": "White Knight Fork Wins Queen #44",
    "rating": 1260,
    "themes": [
      "Fork",
      "Knight"
    ],
    "fen": "4k3/1p6/N7/3q4/8/8/PP6/K7 b - - 0 1",
    "setupMove": "b7b6",
    "solution": [
      "a6c7",
      "e8d8",
      "c7d5"
    ]
  },
  {
    "id": "p122",
    "titleVi": "Chĩa đôi Mã bắt Xe (Trắng #60)",
    "titleEn": "White Knight Fork Wins Rook #60",
    "rating": 1260,
    "themes": [
      "Fork",
      "Knight"
    ],
    "fen": "3k3r/6p1/8/4N3/8/8/6PP/7K b - - 0 1",
    "setupMove": "g7g6",
    "solution": [
      "e5f7",
      "d8c8",
      "f7h8"
    ]
  },
  {
    "id": "p123",
    "titleVi": "Chĩa đôi Mã bắt Hậu (Đen #76)",
    "titleEn": "Black Knight Fork Wins Queen #76",
    "rating": 1260,
    "themes": [
      "Fork",
      "Knight"
    ],
    "fen": "k7/pp6/8/8/4K3/8/Q7/5n2 w - - 0 1",
    "setupMove": "a2b3",
    "solution": [
      "f1d2",
      "e4d4",
      "d2b3"
    ]
  },
  {
    "id": "p124",
    "titleVi": "Chĩa đôi Mã bắt Hậu (Đen #92)",
    "titleEn": "Black Knight Fork Wins Queen #92",
    "rating": 1260,
    "themes": [
      "Fork",
      "Knight"
    ],
    "fen": "k7/pp6/8/8/5Q1n/8/1P6/4K3 w - - 0 1",
    "setupMove": "b2b3",
    "solution": [
      "h4g2",
      "e1d1",
      "g2f4"
    ]
  },
  {
    "id": "p125",
    "titleVi": "Mã nhảy chĩa đôi thắng Xe #330",
    "titleEn": "Black Knight Tactic Wins Rook #330",
    "rating": 1260,
    "themes": [
      "Fork",
      "Knight"
    ],
    "fen": "k7/pp6/8/8/6K1/8/1P6/3R1n2 w - - 0 1",
    "setupMove": "b2b3",
    "solution": [
      "f1e3",
      "g4f4",
      "e3d1"
    ]
  },
  {
    "id": "p126",
    "titleVi": "Mã nhảy chĩa đôi Hậu & Vua #527",
    "titleEn": "Black Center Knight Fork #527",
    "rating": 1260,
    "themes": [
      "Fork",
      "Knight",
      "Tactics"
    ],
    "fen": "7k/6pp/n7/8/8/3K4/Q5P1/8 w - - 0 1",
    "setupMove": "g2g3",
    "solution": [
      "a6b4",
      "d3c3",
      "b4a2"
    ]
  },
  {
    "id": "p127",
    "titleVi": "Chiếu hết hàng cuối (Trắng 2 nước #2)",
    "titleEn": "White Back Rank Sacrifice #2 (Mate in 2)",
    "rating": 1280,
    "themes": [
      "Mate in 2",
      "Back Rank",
      "Sacrifice"
    ],
    "fen": "1k3r2/ppp4p/8/8/8/4Q3/4R1P1/6K1 b - - 0 1",
    "setupMove": "h7h6",
    "solution": [
      "e3e8",
      "f8e8",
      "e2e8"
    ]
  },
  {
    "id": "p128",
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
    "id": "p129",
    "titleVi": "Chĩa đôi Mã bắt Hậu (Trắng #45)",
    "titleEn": "White Knight Fork Wins Queen #45",
    "rating": 1300,
    "themes": [
      "Fork",
      "Knight"
    ],
    "fen": "8/1pq1N3/8/8/5k2/8/PP6/K7 b - - 0 1",
    "setupMove": "b7b6",
    "solution": [
      "e7d5",
      "f4e4",
      "d5c7"
    ]
  },
  {
    "id": "p130",
    "titleVi": "Chĩa đôi Mã bắt Hậu (Trắng #61)",
    "titleEn": "White Knight Fork Wins Queen #61",
    "rating": 1300,
    "themes": [
      "Fork",
      "Knight"
    ],
    "fen": "8/1p3N1k/4q3/8/8/8/PP6/K7 b - - 0 1",
    "setupMove": "b7b6",
    "solution": [
      "f7g5",
      "h7g7",
      "g5e6"
    ]
  },
  {
    "id": "p131",
    "titleVi": "Chĩa đôi Mã bắt Xe (Đen #77)",
    "titleEn": "Black Knight Fork Wins Rook #77",
    "rating": 1300,
    "themes": [
      "Fork",
      "Knight"
    ],
    "fen": "7k/6pp/8/8/8/5n2/6P1/1K3R2 w - - 0 1",
    "setupMove": "g2g3",
    "solution": [
      "f3d2",
      "b1a1",
      "d2f1"
    ]
  },
  {
    "id": "p132",
    "titleVi": "Chĩa đôi Mã bắt Xe (Đen #93)",
    "titleEn": "Black Knight Fork Wins Rook #93",
    "rating": 1300,
    "themes": [
      "Fork",
      "Knight"
    ],
    "fen": "k7/pp6/8/8/7R/4K3/1P6/4n3 w - - 0 1",
    "setupMove": "b2b3",
    "solution": [
      "e1g2",
      "e3d3",
      "g2h4"
    ]
  },
  {
    "id": "p133",
    "titleVi": "Mã nhảy chĩa đôi thắng Hậu #331",
    "titleEn": "White Knight Tactic Wins Queen #331",
    "rating": 1300,
    "themes": [
      "Fork",
      "Knight"
    ],
    "fen": "8/2q1N1p1/8/8/8/2k5/6PP/7K b - - 0 1",
    "setupMove": "g7g6",
    "solution": [
      "e7d5",
      "c3b3",
      "d5c7"
    ]
  },
  {
    "id": "p134",
    "titleVi": "Mã nhảy chĩa đôi thắng Hậu #347",
    "titleEn": "White Knight Tactic Wins Queen #347",
    "rating": 1300,
    "themes": [
      "Fork",
      "Knight"
    ],
    "fen": "4q1N1/1p6/8/8/4k3/8/PP6/K7 b - - 0 1",
    "setupMove": "b7b6",
    "solution": [
      "g8f6",
      "e4d4",
      "f6e8"
    ]
  },
  {
    "id": "p135",
    "titleVi": "Mã nhảy chĩa đôi Hậu & Vua #528",
    "titleEn": "Black Center Knight Fork #528",
    "rating": 1300,
    "themes": [
      "Fork",
      "Knight",
      "Tactics"
    ],
    "fen": "7k/6pp/Q7/3K4/8/8/2n3P1/8 w - - 0 1",
    "setupMove": "g2g3",
    "solution": [
      "c2b4",
      "d5c5",
      "b4a6"
    ]
  },
  {
    "id": "p136",
    "titleVi": "Hậu chiếu chéo bắt Xe đối phương #487",
    "titleEn": "Black Queen Check Wins Loose Rook #487",
    "rating": 1305,
    "themes": [
      "Fork",
      "Queen",
      "Tactics"
    ],
    "fen": "7k/6pp/3q4/8/8/5R2/2P3P1/1K6 w - - 0 1",
    "setupMove": "g2g3",
    "solution": [
      "d6d1",
      "b1b2",
      "d1f3"
    ]
  },
  {
    "id": "p137",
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
    "id": "p138",
    "titleVi": "Chĩa đôi Mã bắt Hậu (Trắng #46)",
    "titleEn": "White Knight Fork Wins Queen #46",
    "rating": 1340,
    "themes": [
      "Fork",
      "Knight"
    ],
    "fen": "8/1k3qp1/8/8/2N5/8/6PP/7K b - - 0 1",
    "setupMove": "g7g6",
    "solution": [
      "c4d6",
      "b7a7",
      "d6f7"
    ]
  },
  {
    "id": "p139",
    "titleVi": "Chĩa đôi Mã bắt Xe (Trắng #62)",
    "titleEn": "White Knight Fork Wins Rook #62",
    "rating": 1340,
    "themes": [
      "Fork",
      "Knight"
    ],
    "fen": "8/1p3r1N/8/8/4k3/8/PP6/K7 b - - 0 1",
    "setupMove": "b7b6",
    "solution": [
      "h7g5",
      "e4d4",
      "g5f7"
    ]
  },
  {
    "id": "p140",
    "titleVi": "Chĩa đôi Mã bắt Hậu (Đen #78)",
    "titleEn": "Black Knight Fork Wins Queen #78",
    "rating": 1340,
    "themes": [
      "Fork",
      "Knight"
    ],
    "fen": "k7/pp6/8/8/1n6/1P6/8/Q3K3 w - - 0 1",
    "setupMove": "a1b2",
    "solution": [
      "b4d3",
      "e1d1",
      "d3b2"
    ]
  },
  {
    "id": "p141",
    "titleVi": "Chĩa đôi Mã bắt Hậu (Đen #94)",
    "titleEn": "Black Knight Fork Wins Queen #94",
    "rating": 1340,
    "themes": [
      "Fork",
      "Knight"
    ],
    "fen": "k7/pp6/8/5K1Q/8/8/1P2n3/8 w - - 0 1",
    "setupMove": "b2b3",
    "solution": [
      "e2g3",
      "f5e5",
      "g3h5"
    ]
  },
  {
    "id": "p142",
    "titleVi": "Mã nhảy chĩa đôi thắng Xe #332",
    "titleEn": "Black Knight Tactic Wins Rook #332",
    "rating": 1340,
    "themes": [
      "Fork",
      "Knight"
    ],
    "fen": "7k/6pp/8/8/R3n3/3K4/6P1/8 w - - 0 1",
    "setupMove": "g2g3",
    "solution": [
      "e4c5",
      "d3c3",
      "c5a4"
    ]
  },
  {
    "id": "p143",
    "titleVi": "Mã nhảy chĩa đôi thắng Xe #348",
    "titleEn": "Black Knight Tactic Wins Rook #348",
    "rating": 1340,
    "themes": [
      "Fork",
      "Knight"
    ],
    "fen": "7k/6pp/8/3K4/8/8/2n3P1/5R2 w - - 0 1",
    "setupMove": "g2g3",
    "solution": [
      "c2e3",
      "d5c5",
      "e3f1"
    ]
  },
  {
    "id": "p144",
    "titleVi": "Mã nhảy chĩa đôi Hậu & Vua #529",
    "titleEn": "Black Center Knight Fork #529",
    "rating": 1340,
    "themes": [
      "Fork",
      "Knight",
      "Tactics"
    ],
    "fen": "7k/6pp/2n5/8/8/8/K1Q3P1/8 w - - 0 1",
    "setupMove": "g2g3",
    "solution": [
      "c6b4",
      "a2a1",
      "b4c2"
    ]
  },
  {
    "id": "p145",
    "titleVi": "Chiếu hết hàng cuối (Trắng 2 nước #4)",
    "titleEn": "White Back Rank Sacrifice #4 (Mate in 2)",
    "rating": 1360,
    "themes": [
      "Mate in 2",
      "Back Rank",
      "Sacrifice"
    ],
    "fen": "1k5r/ppp4p/8/8/8/6Q1/6R1/6K1 b - - 0 1",
    "setupMove": "h7h6",
    "solution": [
      "g3g8",
      "h8g8",
      "g2g8"
    ]
  },
  {
    "id": "p146",
    "titleVi": "Chiếu lộ Mã & Xe bắt Hậu (Trắng #31)",
    "titleEn": "White Discovered Check Knight Wins Queen #31",
    "rating": 1365,
    "themes": [
      "Discovered Attack",
      "Knight"
    ],
    "fen": "2k2q2/3p4/8/2N5/8/8/2R5/K7 b - - 0 1",
    "setupMove": "d7d6",
    "solution": [
      "c5e6",
      "c8b8",
      "e6f8"
    ]
  },
  {
    "id": "p147",
    "titleVi": "Chĩa đôi Mã bắt Xe (Trắng #47)",
    "titleEn": "White Knight Fork Wins Rook #47",
    "rating": 1380,
    "themes": [
      "Fork",
      "Knight"
    ],
    "fen": "2N5/1p6/8/5k2/2r5/8/PP6/K7 b - - 0 1",
    "setupMove": "b7b6",
    "solution": [
      "c8d6",
      "f5e5",
      "d6c4"
    ]
  },
  {
    "id": "p148",
    "titleVi": "Chĩa đôi Mã bắt Hậu (Trắng #63)",
    "titleEn": "White Knight Fork Wins Queen #63",
    "rating": 1380,
    "themes": [
      "Fork",
      "Knight"
    ],
    "fen": "5N2/1p6/8/4k3/5q2/8/PP6/K7 b - - 0 1",
    "setupMove": "b7b6",
    "solution": [
      "f8g6",
      "e5d5",
      "g6f4"
    ]
  },
  {
    "id": "p149",
    "titleVi": "Chĩa đôi Mã bắt Xe (Đen #79)",
    "titleEn": "Black Knight Fork Wins Rook #79",
    "rating": 1380,
    "themes": [
      "Fork",
      "Knight"
    ],
    "fen": "k7/pp6/8/4K3/1R6/8/1P3n2/8 w - - 0 1",
    "setupMove": "b2b3",
    "solution": [
      "f2d3",
      "e5d5",
      "d3b4"
    ]
  },
  {
    "id": "p150",
    "titleVi": "Chĩa đôi Mã bắt Xe (Đen #95)",
    "titleEn": "Black Knight Fork Wins Rook #95",
    "rating": 1380,
    "themes": [
      "Fork",
      "Knight"
    ],
    "fen": "k7/pp6/8/8/4n3/8/1P2R3/7K w - - 0 1",
    "setupMove": "b2b3",
    "solution": [
      "e4g3",
      "h1g1",
      "g3e2"
    ]
  },
  {
    "id": "p151",
    "titleVi": "Tấn công cánh thành (Trắng 2 nước #240)",
    "titleEn": "White Wing Breakthrough #240 (Mate in 2)",
    "rating": 1380,
    "themes": [
      "Mate in 2",
      "Sacrifice",
      "Knight"
    ],
    "fen": "1k6/1p4p1/3N4/4Q3/8/8/3R2P1/6K1 b - - 0 1",
    "setupMove": "g7g6",
    "solution": [
      "d6c4",
      "b8c8",
      "c4b6"
    ]
  },
  {
    "id": "p152",
    "titleVi": "Mã nhảy chĩa đôi thắng Hậu #333",
    "titleEn": "White Knight Tactic Wins Queen #333",
    "rating": 1380,
    "themes": [
      "Fork",
      "Knight"
    ],
    "fen": "8/6p1/k1q5/3N4/8/8/6PP/7K b - - 0 1",
    "setupMove": "g7g6",
    "solution": [
      "d5b4",
      "a6a5",
      "b4c6"
    ]
  },
  {
    "id": "p153",
    "titleVi": "Mã nhảy chĩa đôi thắng Hậu #349",
    "titleEn": "White Knight Tactic Wins Queen #349",
    "rating": 1380,
    "themes": [
      "Fork",
      "Knight"
    ],
    "fen": "8/8/1N1q4/8/8/4k3/PP6/K7 b - - 0 1",
    "setupMove": "d6e7",
    "solution": [
      "b6d5",
      "e3d3",
      "d5e7"
    ]
  },
  {
    "id": "p154",
    "titleVi": "Mã nhảy chĩa đôi Hậu & Vua #530",
    "titleEn": "Black Center Knight Fork #530",
    "rating": 1380,
    "themes": [
      "Fork",
      "Knight",
      "Tactics"
    ],
    "fen": "7k/6pp/K1Q5/8/8/3n4/6P1/8 w - - 0 1",
    "setupMove": "g2g3",
    "solution": [
      "d3b4",
      "a6a5",
      "b4c6"
    ]
  },
  {
    "id": "p155",
    "titleVi": "Chiếu hết hàng cuối bằng Xe & Hậu (2 nước)",
    "titleEn": "Rook & Queen Back Rank Mate in 2",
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
    "id": "p156",
    "titleVi": "Tấn công cánh thành (Trắng 2 nước #241)",
    "titleEn": "White Wing Breakthrough #241 (Mate in 2)",
    "rating": 1420,
    "themes": [
      "Mate in 2",
      "Sacrifice",
      "Knight"
    ],
    "fen": "1k6/1pp3p1/3N4/8/3Q4/8/1R4P1/6K1 b - - 0 1",
    "setupMove": "g7g6",
    "solution": [
      "b2b7",
      "b8a8",
      "d4a7"
    ]
  },
  {
    "id": "p157",
    "titleVi": "Mã nhảy chĩa đôi Hậu & Vua #531",
    "titleEn": "Black Center Knight Fork #531",
    "rating": 1420,
    "themes": [
      "Fork",
      "Knight",
      "Tactics"
    ],
    "fen": "7k/6pp/8/3n4/8/3Q4/2K3P1/8 w - - 0 1",
    "setupMove": "g2g3",
    "solution": [
      "d5b4",
      "c2b2",
      "b4d3"
    ]
  },
  {
    "id": "p158",
    "titleVi": "Chiếu hết hàng cuối (Trắng 2 nước #6)",
    "titleEn": "White Back Rank Sacrifice #6 (Mate in 2)",
    "rating": 1440,
    "themes": [
      "Mate in 2",
      "Back Rank",
      "Sacrifice"
    ],
    "fen": "2k2r2/1ppp3p/8/8/8/4Q3/4R1P1/6K1 b - - 0 1",
    "setupMove": "h7h6",
    "solution": [
      "e3e8",
      "f8e8",
      "e2e8"
    ]
  },
  {
    "id": "p159",
    "titleVi": "Chiếu lộ Xe & Mã thắng Hậu ở góc a4",
    "titleEn": "Knight Jump Discovered Check Wins A4 Queen",
    "rating": 1440,
    "themes": [
      "Discovered Attack",
      "Knight"
    ],
    "fen": "4k3/p4p2/4N3/8/8/1q6/8/4R1K1 b - - 0 1",
    "setupMove": "b3a4",
    "solution": [
      "e6c5",
      "a4e4",
      "c5e4"
    ]
  },
  {
    "id": "p160",
    "titleVi": "Chiếu lộ Mã & Xe bắt Hậu (Trắng #33)",
    "titleEn": "White Discovered Check Knight Wins Queen #33",
    "rating": 1455,
    "themes": [
      "Discovered Attack",
      "Knight"
    ],
    "fen": "3k2q1/4p3/8/3N4/8/8/3R4/1K6 b - - 0 1",
    "setupMove": "e7e6",
    "solution": [
      "d5f6",
      "d8c8",
      "f6g8"
    ]
  },
  {
    "id": "p161",
    "titleVi": "Tấn công cánh thành (Trắng 2 nước #242)",
    "titleEn": "White Wing Breakthrough #242 (Mate in 2)",
    "rating": 1460,
    "themes": [
      "Mate in 2",
      "Sacrifice",
      "Knight"
    ],
    "fen": "k7/1pp3p1/3N4/8/8/2Q5/6PR/6K1 b - - 0 1",
    "setupMove": "g7g6",
    "solution": [
      "c3a5",
      "a8b8",
      "h2h8"
    ]
  },
  {
    "id": "p162",
    "titleVi": "Tấn công cánh thành (Đen 2 nước #274)",
    "titleEn": "Black Wing Breakthrough #274 (Mate in 2)",
    "rating": 1460,
    "themes": [
      "Mate in 2",
      "Sacrifice",
      "Knight"
    ],
    "fen": "6k1/3r2p1/8/3q4/3n4/8/1PP3P1/1K6 w - - 0 1",
    "setupMove": "g2g3",
    "solution": [
      "d5h1",
      "b1a2",
      "d7a7"
    ]
  },
  {
    "id": "p163",
    "titleVi": "Mã nhảy chĩa đôi thắng Hậu #335",
    "titleEn": "White Knight Tactic Wins Queen #335",
    "rating": 1460,
    "themes": [
      "Fork",
      "Knight"
    ],
    "fen": "8/3q2pN/8/3k4/8/8/6PP/7K b - - 0 1",
    "setupMove": "g7g6",
    "solution": [
      "h7f6",
      "d5c5",
      "f6d7"
    ]
  },
  {
    "id": "p164",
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
    "id": "p165",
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
    "id": "p166",
    "titleVi": "Phối hợp tấn công thành (Trắng 2 nước #228)",
    "titleEn": "White Combined Assault #228 (Mate in 2)",
    "rating": 1500,
    "themes": [
      "Mate in 2",
      "Battery",
      "Sacrifice"
    ],
    "fen": "5k1r/1p2p1p1/8/Q7/B7/8/2R5/3K4 b - - 0 1",
    "setupMove": "b7b6",
    "solution": [
      "a5f5",
      "f8g8",
      "c2c8"
    ]
  },
  {
    "id": "p167",
    "titleVi": "Tấn công cánh thành (Trắng 2 nước #243)",
    "titleEn": "White Wing Breakthrough #243 (Mate in 2)",
    "rating": 1500,
    "themes": [
      "Mate in 2",
      "Sacrifice",
      "Knight"
    ],
    "fen": "1k6/1p4p1/3N4/4Q3/8/8/5RP1/6K1 b - - 0 1",
    "setupMove": "g7g6",
    "solution": [
      "d6b5",
      "b8c8",
      "e5c7"
    ]
  },
  {
    "id": "p168",
    "titleVi": "Tấn công cánh thành (Đen 2 nước #275)",
    "titleEn": "Black Wing Breakthrough #275 (Mate in 2)",
    "rating": 1500,
    "themes": [
      "Mate in 2",
      "Sacrifice",
      "Knight"
    ],
    "fen": "1k6/1p6/8/8/5q2/4n3/1P4P1/6K1 w - - 0 1",
    "setupMove": "b2b3",
    "solution": [
      "f4g3",
      "b3b4",
      "g3g2"
    ]
  },
  {
    "id": "p169",
    "titleVi": "Đòn Xiên Xe hàng ngang (Trắng #25)",
    "titleEn": "White Rank Rook Skewer #25",
    "rating": 1505,
    "themes": [
      "Skewer",
      "Rook"
    ],
    "fen": "r2k4/4p3/8/8/7R/8/1K6/8 b - - 0 1",
    "setupMove": "e7e6",
    "solution": [
      "h4h8",
      "d8c7",
      "h8a8"
    ]
  },
  {
    "id": "p170",
    "titleVi": "Chiếu hết hàng cuối (Trắng 2 nước #8)",
    "titleEn": "White Back Rank Sacrifice #8 (Mate in 2)",
    "rating": 1520,
    "themes": [
      "Mate in 2",
      "Back Rank",
      "Sacrifice"
    ],
    "fen": "2k4r/1ppp3p/8/8/8/6Q1/6R1/6K1 b - - 0 1",
    "setupMove": "h7h6",
    "solution": [
      "g3g8",
      "h8g8",
      "g2g8"
    ]
  },
  {
    "id": "p171",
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
    "id": "p172",
    "titleVi": "Đòn Xiên Xe hàng ngang (Đen #26)",
    "titleEn": "Black Rank Rook Skewer #26",
    "rating": 1540,
    "themes": [
      "Skewer",
      "Rook"
    ],
    "fen": "8/2k5/8/r7/8/8/5P2/4K2R w - - 0 1",
    "setupMove": "f2f3",
    "solution": [
      "a5a1",
      "e1f2",
      "a1h1"
    ]
  },
  {
    "id": "p173",
    "titleVi": "Tấn công cánh thành (Đen 2 nước #276)",
    "titleEn": "Black Wing Breakthrough #276 (Mate in 2)",
    "rating": 1540,
    "themes": [
      "Mate in 2",
      "Sacrifice",
      "Knight"
    ],
    "fen": "6k1/1r4p1/2q5/8/3n4/8/1PP3P1/K7 w - - 0 1",
    "setupMove": "g2g3",
    "solution": [
      "b7a7",
      "a1b1",
      "c6h1"
    ]
  },
  {
    "id": "p174",
    "titleVi": "Chiếu lộ Mã & Xe bắt Hậu (Trắng #35)",
    "titleEn": "White Discovered Check Knight Wins Queen #35",
    "rating": 1545,
    "themes": [
      "Discovered Attack",
      "Knight"
    ],
    "fen": "4k2q/5p2/8/4N3/8/8/4R3/2K5 b - - 0 1",
    "setupMove": "f7f6",
    "solution": [
      "e5g6",
      "e8d8",
      "g6h8"
    ]
  },
  {
    "id": "p175",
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
    "id": "p176",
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
    "id": "p177",
    "titleVi": "Đòn Xiên Xe cột dọc bắt Xe (Đen #124)",
    "titleEn": "Black Rook File Skewer #124",
    "rating": 1600,
    "themes": [
      "Skewer",
      "Rook"
    ],
    "fen": "7k/6pp/5r2/8/3K4/8/6P1/3R4 w - - 0 1",
    "setupMove": "g2g3",
    "solution": [
      "f6d6",
      "d4c4",
      "d6d1"
    ]
  },
  {
    "id": "p178",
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
    "id": "p179",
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
    "id": "p180",
    "titleVi": "Đòn Xiên Tượng bắt Hậu (Đen #125)",
    "titleEn": "Black Bishop Diagonal Skewer #125",
    "rating": 1640,
    "themes": [
      "Skewer",
      "Bishop"
    ],
    "fen": "k7/pp6/7Q/8/5K2/2b5/1P6/8 w - - 0 1",
    "setupMove": "b2b3",
    "solution": [
      "c3d2",
      "f4e4",
      "d2h6"
    ]
  },
  {
    "id": "p181",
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
    "id": "p182",
    "titleVi": "Tấn công cánh thành (Đen 2 nước #279)",
    "titleEn": "Black Wing Breakthrough #279 (Mate in 2)",
    "rating": 1660,
    "themes": [
      "Mate in 2",
      "Sacrifice",
      "Knight"
    ],
    "fen": "6k1/3r2p1/2q5/8/3n4/8/1PP3P1/K7 w - - 0 1",
    "setupMove": "g2g3",
    "solution": [
      "d7a7",
      "a1b1",
      "c6h1"
    ]
  },
  {
    "id": "p183",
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
    "id": "p184",
    "titleVi": "Đòn Xiên Xe cột dọc bắt Xe (Trắng #126)",
    "titleEn": "White Rook File Skewer #126",
    "rating": 1680,
    "themes": [
      "Skewer",
      "Rook"
    ],
    "fen": "2r5/6p1/8/2k5/8/4R3/6PP/7K b - - 0 1",
    "setupMove": "g7g6",
    "solution": [
      "e3c3",
      "c5b5",
      "c3c8"
    ]
  },
  {
    "id": "p185",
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
    "id": "p186",
    "titleVi": "Đòn Xiên Tượng bắt Hậu (Trắng #127)",
    "titleEn": "White Bishop Diagonal Skewer #127",
    "rating": 1720,
    "themes": [
      "Skewer",
      "Bishop"
    ],
    "fen": "8/1p4q1/8/4k3/1B6/8/PP6/K7 b - - 0 1",
    "setupMove": "b7b6",
    "solution": [
      "b4c3",
      "e5d5",
      "c3g7"
    ]
  },
  {
    "id": "p187",
    "titleVi": "Tấn công cánh thành (Trắng 2 nước #233)",
    "titleEn": "White Wing Breakthrough #233 (Mate in 2)",
    "rating": 1740,
    "themes": [
      "Mate in 2",
      "Sacrifice",
      "Knight"
    ],
    "fen": "k7/1pp3p1/3N4/8/8/2Q5/1R4P1/6K1 b - - 0 1",
    "setupMove": "g7g6",
    "solution": [
      "c3a5",
      "a8b8",
      "b2b7"
    ]
  },
  {
    "id": "p188",
    "titleVi": "Tấn công cánh thành (Trắng 2 nước #234)",
    "titleEn": "White Wing Breakthrough #234 (Mate in 2)",
    "rating": 1780,
    "themes": [
      "Mate in 2",
      "Sacrifice",
      "Knight"
    ],
    "fen": "1k6/1p4p1/3N4/4Q3/8/8/6PR/6K1 b - - 0 1",
    "setupMove": "g7g6",
    "solution": [
      "d6b5",
      "b8c8",
      "e5c7"
    ]
  },
  {
    "id": "p189",
    "titleVi": "Tấn công cánh thành (Đen 2 nước #283)",
    "titleEn": "Black Wing Breakthrough #283 (Mate in 2)",
    "rating": 1820,
    "themes": [
      "Mate in 2",
      "Sacrifice",
      "Knight"
    ],
    "fen": "6k1/5rp1/2q5/8/3n4/8/1PP3P1/K7 w - - 0 1",
    "setupMove": "g2g3",
    "solution": [
      "f7f1",
      "a1a2",
      "c6a8"
    ]
  },
  {
    "id": "p190",
    "titleVi": "Chiếu lộ Mã & Xe bắt Hậu (Trắng #27)",
    "titleEn": "White Discovered Check Knight Wins Queen #27",
    "rating": 1860,
    "themes": [
      "Discovered Attack",
      "Knight"
    ],
    "fen": "k2q4/1p6/8/N7/8/8/R7/6K1 b - - 0 1",
    "setupMove": "b7b6",
    "solution": [
      "a5c6",
      "a8b7",
      "c6d8"
    ]
  },
  {
    "id": "p191",
    "titleVi": "Tấn công cánh thành (Trắng 2 nước #236)",
    "titleEn": "White Wing Breakthrough #236 (Mate in 2)",
    "rating": 1860,
    "themes": [
      "Mate in 2",
      "Sacrifice",
      "Knight"
    ],
    "fen": "k7/1pp3p1/3N4/8/8/2Q5/3R2P1/6K1 b - - 0 1",
    "setupMove": "g7g6",
    "solution": [
      "c3c7",
      "a8a7",
      "c7b7"
    ]
  },
  {
    "id": "p192",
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
    "id": "p193",
    "titleVi": "Tấn công cánh thành (Trắng 2 nước #237)",
    "titleEn": "White Wing Breakthrough #237 (Mate in 2)",
    "rating": 1900,
    "themes": [
      "Mate in 2",
      "Sacrifice",
      "Knight"
    ],
    "fen": "1k6/1p4p1/3N4/4Q3/8/8/1R4P1/6K1 b - - 0 1",
    "setupMove": "g7g6",
    "solution": [
      "d6b5",
      "b8c8",
      "e5c7"
    ]
  },
  {
    "id": "p194",
    "titleVi": "Tấn công cánh thành (Đen 2 nước #285)",
    "titleEn": "Black Wing Breakthrough #285 (Mate in 2)",
    "rating": 1900,
    "themes": [
      "Mate in 2",
      "Sacrifice",
      "Knight"
    ],
    "fen": "6k1/1r4p1/8/3q4/3n4/8/1PP3P1/1K6 w - - 0 1",
    "setupMove": "g2g3",
    "solution": [
      "d5h1",
      "b1a2",
      "b7a7"
    ]
  },
  {
    "id": "p195",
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
    "id": "p196",
    "titleVi": "Tấn công cánh thành (Đen 2 nước #286)",
    "titleEn": "Black Wing Breakthrough #286 (Mate in 2)",
    "rating": 1940,
    "themes": [
      "Mate in 2",
      "Sacrifice",
      "Knight"
    ],
    "fen": "6k1/6pr/2q5/8/3n4/8/1PP3P1/K7 w - - 0 1",
    "setupMove": "g2g3",
    "solution": [
      "h7h1",
      "a1a2",
      "c6a8"
    ]
  },
  {
    "id": "p197",
    "titleVi": "Chiếu lộ Mã & Xe bắt Hậu (Trắng #29)",
    "titleEn": "White Discovered Check Knight Wins Queen #29",
    "rating": 1950,
    "themes": [
      "Discovered Attack",
      "Knight"
    ],
    "fen": "1k2q3/2p5/8/1N6/8/8/1R6/7K b - - 0 1",
    "setupMove": "c7c6",
    "solution": [
      "b5d6",
      "b8a8",
      "d6e8"
    ]
  },
  {
    "id": "p198",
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
    "id": "p199",
    "titleVi": "Tấn công cánh thành (Trắng 2 nước #239)",
    "titleEn": "White Wing Breakthrough #239 (Mate in 2)",
    "rating": 1980,
    "themes": [
      "Mate in 2",
      "Sacrifice",
      "Knight"
    ],
    "fen": "k7/1pp3p1/3N4/8/8/2Q5/5RP1/6K1 b - - 0 1",
    "setupMove": "g7g6",
    "solution": [
      "c3a5",
      "a8b8",
      "f2f8"
    ]
  },
  {
    "id": "p200",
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
  }
];
