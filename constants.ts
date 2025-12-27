
import { Question } from './types';

export const VOCAB_POOL: Question[] = [
  // Unit 1: My New School
  { id: 1, type: 'VISUAL', emoji: '🎒', unit: "Unit 1", question: "What school thing is this?", options: ["Pencil case", "School bag", "Notebook", "Calculator"], correctAnswer: 1, explanation: "Đây là 'school bag' (cặp sách) dùng để đựng đồ dùng học tập.", },
  { id: 2, type: 'VOCAB_CHOICE', unit: "Unit 1", question: "Students always look smart in their ______.", options: ["hats", "socks", "uniforms", "bags"], correctAnswer: 2, explanation: "Uniforms là đồng phục, giúp học sinh trông gọn gàng, bảnh bao.", },
  { id: 3, type: 'RIDDLE', unit: "Unit 1", question: "A room with many books for students to read.", options: ["Gym", "Canteen", "Library", "Garden"], correctAnswer: 2, explanation: "Library (thư viện) là nơi chứa nhiều sách để đọc và mượn.", },
  
  // Unit 2: My House
  { id: 4, type: 'VISUAL', emoji: '🛋️', unit: "Unit 2", question: "Which room usually has a sofa and a TV?", options: ["Kitchen", "Bathroom", "Living room", "Bedroom"], correctAnswer: 2, explanation: "Living room (phòng khách) thường có sofa và TV để tiếp khách.", },
  { id: 5, type: 'MEANING', unit: "Unit 2", question: "Từ 'Attic' trong tiếng Anh nghĩa là gì?", options: ["Tầng hầm", "Phòng gác mái", "Nhà bếp", "Sân sau"], correctAnswer: 1, explanation: "Attic là phòng gác mái, nằm ở phần cao nhất của ngôi nhà.", },
  { id: 6, type: 'VOCAB_CHOICE', unit: "Unit 2", question: "The cat is ______ the lamp and the computer.", options: ["between", "under", "next to", "behind"], correctAnswer: 0, explanation: "Between... and... dùng để chỉ vị trí ở giữa hai vật.", },

  // Unit 3: My Friends
  { id: 7, type: 'VISUAL', emoji: '🎨', unit: "Unit 3", question: "A person who has many new ideas is ______.", options: ["Kind", "Creative", "Hard-working", "Shy"], correctAnswer: 1, explanation: "Creative có nghĩa là sáng tạo, luôn có những ý tưởng mới.", },
  { id: 8, type: 'RIDDLE', unit: "Unit 3", question: "A person who talks a lot is ______.", options: ["Quiet", "Talkative", "Patient", "Brave"], correctAnswer: 1, explanation: "Talkative là người hay nói, nói nhiều.", },
  { id: 9, type: 'MEANING', unit: "Unit 3", question: "Người luôn giúp đỡ mọi người được gọi là:", options: ["Selfish", "Helpful", "Lazy", "Naughty"], correctAnswer: 1, explanation: "Helpful là người sẵn lòng giúp đỡ người khác.", },

  // Unit 4: My Neighbourhood
  { id: 10, type: 'VISUAL', emoji: '🥖', unit: "Unit 4", question: "You can buy bread at the ______.", options: ["Cinema", "Bakery", "Market", "Bank"], correctAnswer: 1, explanation: "Bakery là tiệm bánh mì, nơi làm và bán bánh mì.", },
  { id: 11, type: 'VOCAB_CHOICE', unit: "Unit 4", question: "The air in the city is ______, but in the country it's fresh.", options: ["noisy", "crowded", "polluted", "quiet"], correctAnswer: 2, explanation: "Polluted (ô nhiễm) thường nói về không khí ở thành phố lớn.", },
  { id: 12, type: 'MEANING', unit: "Unit 4", question: "Từ 'Convenient' có nghĩa là gì?", options: ["Bất tiện", "Tiện lợi", "Ồn ào", "Xa xôi"], correctAnswer: 1, explanation: "Convenient nghĩa là thuận tiện, tiện lợi cho việc gì đó.", },

  // Unit 5: Natural Wonders
  { id: 13, type: 'VISUAL', emoji: '🏔️', unit: "Unit 5", question: "Fansipan is the highest ______ in Viet Nam.", options: ["waterfall", "mountain", "island", "forest"], correctAnswer: 1, explanation: "Fansipan là đỉnh núi cao nhất Việt Nam (mountain).", },
  { id: 14, type: 'RIDDLE', unit: "Unit 5", question: "A large area of water surrounded by land.", options: ["Ocean", "Lake", "River", "Sea"], correctAnswer: 1, explanation: "Lake (hồ) là vùng nước lớn được bao quanh bởi đất liền.", },
  { id: 15, type: 'VOCAB_CHOICE', unit: "Unit 5", question: "You ______ travel alone in the forest. It's dangerous.", options: ["must", "mustn't", "can", "should"], correctAnswer: 1, explanation: "Mustn't diễn tả sự ngăn cấm, không được phép làm gì.", },
  { id: 16, type: 'MEANING', unit: "Unit 5", question: "Bạn dùng gì để bảo vệ da khi đi nắng?", options: ["Painkiller", "Plaster", "Suncream", "Scissors"], correctAnswer: 2, explanation: "Suncream là kem chống nắng.", },

  // Unit 6: Our Tet Holiday
  { id: 17, type: 'VISUAL', emoji: '🧧', unit: "Unit 6", question: "Children get ______ at Tet.", options: ["Candy", "Lucky money", "Books", "Toys"], correctAnswer: 1, explanation: "Trẻ em thường nhận được 'lucky money' (tiền lì xì) vào dịp Tết.", },
  { id: 18, type: 'RIDDLE', unit: "Unit 6", question: "People often ______ their houses before Tet.", options: ["break", "buy", "decorate", "sell"], correctAnswer: 2, explanation: "Decorate (trang trí) nhà cửa là phong tục trước Tết.", },
  { id: 19, type: 'VOCAB_CHOICE', unit: "Unit 6", question: "Children ______ break things during Tet.", options: ["should", "shouldn't", "must", "can"], correctAnswer: 1, explanation: "Shouldn't (không nên) làm vỡ đồ đạc vào ngày Tết.", },
  { id: 20, type: 'MEANING', unit: "Unit 6", question: "Từ 'Gathering' trong 'Family gathering' là gì?", options: ["Sự chia cách", "Sự tụ họp", "Sự mua sắm", "Sự dọn dẹp"], correctAnswer: 1, explanation: "Family gathering là dịp cả gia đình tụ họp, quây quần.", }
];

export const QUESTIONS = VOCAB_POOL;
