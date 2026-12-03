// Mơmaid Swimwear (@momaid.co) — Real Catalog & Material Atelier Data
// Khởi nguồn Đảo Phú Quý (@momaid.homestay) · TP.HCM · 077 286 7049 · momaid.co@gmail.com

export const MOMAID_MATERIALS = [
  {
    id: 'spf-swim',
    index: '01',
    name: 'SPF 40+ Sun-Protective Swim Knit',
    viName: 'Vải bơi chống nắng co giãn mềm mịn',
    composition: '82% Polyamide · 18% Elastane · SPF 40+ · 215 GSM',
    swatchStyle: 'ribbed',
    summary:
      'Dòng vải bơi chuyên dụng của Mơmaid cho bơi lặn, freediving và lướt sóng: mềm mịn trên da, co giãn 4 chiều thoải mái vận động và bảo vệ làn da khỏi tia UV dưới nắng biển Đảo Phú Quý.',
    highlights: [
      'Chống tia cực tím SPF 40+ bảo vệ da khi hoạt động lâu ngoài biển',
      'Co giãn 4 chiều mềm mịn, thoát nước nhanh và giữ phom ổn định',
      'Kháng muối biển và clo hồ bơi, hạn chế bai dão sau nhiều mùa hè'
    ],
    careNote: 'Giặt tay nhẹ với nước mát sau khi xuống biển, phơi nơi thoáng gió.'
  },
  {
    id: 'sculpt-lined',
    index: '02',
    name: 'Double-Lined Sculpt Jersey',
    viName: 'Vải định hình 2 lớp & may giấu đường chỉ',
    composition: '80% Nylon Microfiber · 20% Elastane · 230 GSM',
    swatchStyle: 'noir',
    summary:
      'Kết cấu dệt mịn dày dặn kết hợp kỹ thuật may lót 2 lớp liền mạch (seamless finish), đảm bảo không xuyên thấu kể cả ở các tông màu trắng ngọc, kem sữa hay hồng phấn.',
    highlights: [
      'May lót 2 lớp dày dặn, tuyệt đối không lộ hay xuyên thấu khi ướt',
      'Đệm mút mềm có khe tháo rời, ôm nâng tự nhiên chuẩn tỷ lệ Á Đông',
      'Khóa kéo tương phản & nút vỏ sò / khoen kim loại chống oxy hóa muối biển'
    ],
    careNote: 'Không dùng chất tẩy mạnh hay bàn ủi trực tiếp lên bề mặt vải.'
  },
  {
    id: 'textured-ruched',
    index: '03',
    name: 'Textured & Ruched Swim Fabric',
    viName: 'Vải dệt gân nhún bắt nắng tinh tế',
    composition: '85% Recycled Polyamide · 15% Spandex · 220 GSM',
    swatchStyle: 'disco',
    summary:
      'Bề mặt dệt gân nhẹ và xử lý nhún mềm tạo hiệu ứng khối tự nhiên trên cơ thể, mang lại vẻ nữ tính phóng khoáng mà vẫn chắc chắn khi xuống nước.',
    highlights: [
      'Hiệu ứng bề mặt bắt sáng dịu mắt dưới nắng chiều & ánh hoàng hôn',
      'Ôm gọn đường cong mà không tạo vết hằn lên da nhạy cảm',
      'Giữ sắc độ màu tự nhiên: xanh rêu, vàng hoa nắng, nâu socola'
    ],
    careNote: 'Giặt riêng với nước lạnh, tránh vắt xoắn mạnh để giữ nếp vải.'
  },
  {
    id: 'resort-mesh',
    index: '04',
    name: 'Soft Bolero & Wrap Skirt Knit',
    viName: 'Vải mỏng nhẹ thoáng khí cho tay dài & chân váy biển',
    composition: '84% Soft Micro-Polyamide · 16% Elastane · 175 GSM',
    swatchStyle: 'linen',
    summary:
      'Sợi dệt siêu nhẹ tạo độ rủ mềm mại cho thiết kế áo tay dài bolero, tay loe và chân váy buộc đồng bộ — che nắng dịu cho vai & hông mà vẫn cực kỳ thoáng mát.',
    highlights: [
      'Nhẹ tênh, không nặng nước khi mặc xuống biển hay chụp lookbook',
      'Che nắng nhẹ nhàng mà vẫn khoe trọn nét thanh mảnh, bay bổng',
      'Đồng màu tuyệt đối với set bikini bên trong'
    ],
    careNote: 'Giặt tay bằng nước lạnh và phơi móc tự nhiên trong bóng râm.'
  }
];

export const MOMAID_PRODUCTS = [
  {
    id: 'ziptide',
    name: 'Ziptide',
    subtitle: 'Áo tắm dài tay khóa kéo trước chống nắng SPF 40+',
    category: 'longsleeve',
    categoryLabel: 'Dài tay chống nắng',
    mood: 'fresh',
    moodLabel: 'Tươi mát Coastal',
    coverage: 'modest',
    coverageLabel: 'Kín đáo / Che bụng',
    fabricId: 'spf-swim',
    fabricShort: 'Vải chống nắng SPF 40+',
    price: 860000,
    colors: [
      {
        name: 'Vàng kem / Khóa đen',
        hex: '#F3EEDB',
        image: 'assets/images/real/ziptide-model.jpg',
        flatImage: 'assets/images/real/ziptide-cream-flat.jpg'
      },
      {
        name: 'Hồng phấn / Khóa đỏ',
        hex: '#E8AEB6',
        image: 'assets/images/real/hero-cover.jpg',
        flatImage: 'assets/images/real/ziptide-pink-flat.jpg'
      },
      {
        name: 'Xám đen / Khóa xanh băng',
        hex: '#1E252B',
        image: 'assets/images/real/ziptide-flat.jpg',
        flatImage: 'assets/images/real/ziptide-flat.jpg',
        isFlat: true
      },
      {
        name: 'Đỏ hồng rượu',
        hex: '#7D202A',
        image: 'assets/images/real/ziptide-burgundy-flat.jpg',
        flatImage: 'assets/images/real/ziptide-burgundy-flat.jpg',
        isFlat: true
      }
    ],
    sizes: ['S', 'M', 'L'],
    fitSpecs: {
      padding: 'Mút rời êm nhẹ, dễ điều chỉnh độ mở cổ',
      silhouette: 'Dài tay chống nắng, cắt hông cao thanh thoát',
      lining: 'Khóa zip trước dễ mặc, chống gỉ nước biển',
      fabric: 'Vải bơi co giãn mềm mịn SPF 40+'
    },
    isNew: true,
    isFeatured: true,
    soldCount: 540,
    image: 'assets/images/real/ziptide-model.jpg',
    flatImage: 'assets/images/real/ziptide-flat.jpg',
    description:
      'Thiết kế dành cho những nàng yêu bơi lặn, freediving và lướt sóng: dài tay chống nắng SPF 40+, khóa kéo trước tiện lợi dễ mặc và chất vải co giãn mềm mịn ôm gọn dáng người.'
  },
  {
    id: 'sea-grass',
    name: 'Sea Grass',
    subtitle: 'Bikini yếm khoen giữa kèm tay dài bolero',
    category: 'bikini',
    categoryLabel: 'Bikini hai mảnh',
    mood: 'classic',
    moodLabel: 'Tối giản Classic',
    coverage: 'balanced',
    coverageLabel: 'Cân đối tôn dáng',
    fabricId: 'resort-mesh',
    fabricShort: 'Bolero mềm · Khoen giữa',
    price: 790000,
    colors: [
      {
        name: 'Trắng ngọc',
        hex: '#F7F8F9',
        image: 'assets/images/real/seagrass-model.jpg',
        flatImage: 'assets/images/real/seagrass-flat.jpg'
      },
      {
        name: 'Đỏ hồng',
        hex: '#A92439',
        image: 'assets/images/real/seagrass-red-model.jpg',
        flatImage: 'assets/images/real/seagrass-flat.jpg'
      },
      {
        name: 'Xanh rêu',
        hex: '#545B47',
        image: 'assets/images/real/seagrass-olive-model.jpg',
        flatImage: 'assets/images/real/seagrass-flat.jpg'
      },
      {
        name: 'Nâu Socola',
        hex: '#5A3A2E',
        image: 'assets/images/real/seagrass-flat.jpg',
        flatImage: 'assets/images/real/seagrass-flat.jpg',
        isFlat: true
      }
    ],
    sizes: ['S', 'M'],
    fitSpecs: {
      padding: 'Mút định hình ôm gọn, tạo khe tự nhiên',
      silhouette: 'Áo yếm khoen giữa phối tay dài & quần dây buộc',
      lining: 'Lót 2 lớp mềm mịn, không lộ khi xuống nước',
      fabric: 'Soft Micro-Polyamide co giãn 4 chiều'
    },
    isNew: true,
    isFeatured: true,
    soldCount: 495,
    image: 'assets/images/real/seagrass-model.jpg',
    flatImage: 'assets/images/real/seagrass-flat.jpg',
    description:
      'Top 1 bikini được yêu thích nhất tại Mơmaid: kết hợp tinh tế giữa dáng bikini buộc dây quyến rũ và phần tay dài bolero che nắng nhẹ nhàng, cực kỳ tôn vai và vòng eo.'
  },
  {
    id: 'midnight-rain',
    name: 'Midnight Rain',
    subtitle: 'Áo tắm dài tay cài nút hở tinh tế',
    category: 'longsleeve',
    categoryLabel: 'Dài tay chống nắng',
    mood: 'noir',
    moodLabel: 'Sắc sảo Noir',
    coverage: 'modest',
    coverageLabel: 'Kín đáo / Che bụng',
    fabricId: 'sculpt-lined',
    fabricShort: 'Sculpt 2 lớp · Cài nút trước',
    price: 880000,
    colors: [
      {
        name: 'Đen',
        hex: '#181B1F',
        image: 'assets/images/real/midnight-model.jpg',
        flatImage: 'assets/images/real/midnight-flat.jpg'
      },
      {
        name: 'Trắng',
        hex: '#F8F9FA',
        image: 'assets/images/real/midnight-flat.jpg',
        flatImage: 'assets/images/real/midnight-flat.jpg',
        isFlat: true
      }
    ],
    sizes: ['S', 'M', 'L'],
    fitSpecs: {
      padding: 'Mút đúc mềm có khe tháo rời',
      silhouette: 'Kín đáo vận động nhưng có điểm nhấn cài nút hở ngực',
      lining: 'Lót 2 lớp tuyệt đối không xuyên thấu kể cả màu trắng',
      fabric: 'Double-Lined Sculpt Jersey 230 GSM'
    },
    isNew: true,
    isFeatured: true,
    soldCount: 380,
    image: 'assets/images/real/midnight-model.jpg',
    flatImage: 'assets/images/real/midnight-flat.jpg',
    description:
      'Kín đáo, thoải mái bơi lặn hay lướt ván nhưng không hề nhàm chán nhờ hàng nút cài trước tạo khoảng hở vừa đủ tinh tế — giữ trọn vẻ nữ tính và năng động giữa biển.'
  },
  {
    id: 'pink-beach',
    name: 'Pink Beach',
    subtitle: 'Bikini hai mảnh kèm chân váy buộc đồng bộ',
    category: 'bikini',
    categoryLabel: 'Bikini hai mảnh',
    mood: 'classic',
    moodLabel: 'Tối giản Classic',
    coverage: 'balanced',
    coverageLabel: 'Cân đối tôn dáng',
    fabricId: 'resort-mesh',
    fabricShort: 'Set bikini + váy buộc',
    price: 780000,
    colors: [
      {
        name: 'Hồng san hô',
        hex: '#E46A92',
        image: 'assets/images/real/pinkbeach-model.jpg',
        flatImage: 'assets/images/real/pinkbeach-pink-hanger.jpg'
      },
      {
        name: 'Xanh biển',
        hex: '#5AA9D6',
        image: 'assets/images/real/pinkbeach-flat.jpg',
        flatImage: 'assets/images/real/pinkbeach-flat.jpg'
      }
    ],
    sizes: ['S', 'M', 'L'],
    fitSpecs: {
      padding: 'Mút rời đẩy nhẹ tự nhiên',
      silhouette: 'Kèm chân váy buộc hông che khuyết điểm tinh tế',
      lining: 'Lót 2 lớp liền mạch êm ái trên da',
      fabric: 'Soft Swim Knit + Wrap Skirt đồng màu'
    },
    isNew: false,
    isFeatured: true,
    soldCount: 445,
    image: 'assets/images/real/pinkbeach-model.jpg',
    flatImage: 'assets/images/real/pinkbeach-flat.jpg',
    description:
      'Set bikini hai mảnh ngọt ngào đi kèm chân váy buộc đồng bộ, giúp nàng linh hoạt biến hóa từ bãi cát đến hồ bơi mà vẫn giữ trọn vẻ thanh thoát, tôn dáng.'
  },
  {
    id: 'afterglow',
    name: 'Afterglow',
    subtitle: 'Bikini hai mảnh viền tương phản hoàng hôn',
    category: 'bikini',
    categoryLabel: 'Bikini hai mảnh',
    mood: 'disco',
    moodLabel: 'Hoàng hôn & Ánh nắng',
    coverage: 'bold',
    coverageLabel: 'Cắt xẻ quyến rũ',
    fabricId: 'sculpt-lined',
    fabricShort: 'Viền tương phản · Lót 2 lớp',
    price: 760000,
    colors: [
      {
        name: 'Nâu Socola / Viền kem',
        hex: '#5C3B31',
        image: 'assets/images/real/afterglow-model.jpg',
        flatImage: 'assets/images/real/afterglow-flat.jpg'
      },
      {
        name: 'Hồng phấn / Viền kem',
        hex: '#E8A8BA',
        image: 'assets/images/real/afterglow-pink-hanger.jpg',
        flatImage: 'assets/images/real/afterglow-pink-hanger.jpg'
      }
    ],
    sizes: ['S', 'M', 'L'],
    fitSpecs: {
      padding: 'Mút mềm tháo rời, dây buộc tùy chỉnh',
      silhouette: 'Đường viền tương phản sắc nét tôn vòng 1 & hông',
      lining: 'Lót 2 lớp mềm mịn, nhanh khô',
      fabric: 'Double-Lined Sculpt Jersey'
    },
    isNew: false,
    isFeatured: true,
    soldCount: 360,
    image: 'assets/images/real/afterglow-model.jpg',
    flatImage: 'assets/images/real/afterglow-flat.jpg',
    description:
      'Chụp giữa ánh hoàng hôn Đảo Phú Quý — Afterglow mang sắc nâu socola tôn da cùng đường viền kem tương phản cổ điển, vừa phóng khoáng vừa cực kỳ bắt sáng.'
  },
  {
    id: 'seaweed',
    name: 'Seaweed',
    subtitle: 'Bikini hai mảnh nhún mềm sắc xanh biển sâu',
    category: 'bikini',
    categoryLabel: 'Bikini hai mảnh',
    mood: 'fresh',
    moodLabel: 'Tươi mát Coastal',
    coverage: 'bold',
    coverageLabel: 'Cắt xẻ quyến rũ',
    fabricId: 'textured-ruched',
    fabricShort: 'Vải nhún mềm bắt nắng',
    price: 740000,
    colors: [
      { name: 'Xanh lá biển', hex: '#3C7A57' }
    ],
    sizes: ['S', 'M'],
    fitSpecs: {
      padding: 'Mút rời mỏng nhẹ tự nhiên',
      silhouette: 'Chi tiết nhún mềm tạo độ đầy đặn tinh tế',
      lining: 'Lót 2 lớp ôm êm không hằn da',
      fabric: 'Textured & Ruched Swim Fabric'
    },
    isNew: false,
    isFeatured: false,
    soldCount: 250,
    image: 'assets/images/real/seaweed-model.jpg',
    flatImage: 'assets/images/real/seaweed-flat.jpg',
    description:
      'Lấy cảm hứng từ sắc xanh tự nhiên của rong biển dưới làn nước trong veo, Seaweed nổi bật với bề mặt vải nhún mềm dịu dàng và phom cắt tối giản cực kỳ tôn làn da rám nắng.'
  },
  {
    id: 'starfish-sun',
    name: 'Starfish Sun',
    subtitle: 'Bikini vàng hoa nắng điểm khoen sao biển kèm váy',
    category: 'bikini',
    categoryLabel: 'Bikini hai mảnh',
    mood: 'disco',
    moodLabel: 'Hoàng hôn & Ánh nắng',
    coverage: 'balanced',
    coverageLabel: 'Cân đối tôn dáng',
    fabricId: 'textured-ruched',
    fabricShort: 'Khoen sao biển bạc · Kèm váy',
    price: 790000,
    colors: [
      { name: 'Vàng hoa nắng', hex: '#E3B63D' }
    ],
    sizes: ['S', 'M'],
    fitSpecs: {
      padding: 'Mút định hình ôm gọn vòng 1',
      silhouette: 'Khoen sao biển kim loại bạc giữa ngực + váy ngắn đồng bộ',
      lining: 'Phụ kiện hợp kim chống gỉ nước biển',
      fabric: 'Textured Swim Knit 2 lớp'
    },
    isNew: false,
    isFeatured: false,
    soldCount: 275,
    image: 'assets/images/real/starfish-model.jpg',
    flatImage: 'assets/images/real/starfish-flat.jpg',
    description:
      '“Tôi thấy hoa vàng giữa biển xanh” — thiết kế bikini sắc vàng nắng rực rỡ kết hợp khoen sao biển ánh bạc đặc trưng của Mơmaid và chân váy ngắn đồng bộ siêu cuốn hút.'
  },
  {
    id: 'phu-quy-shell',
    name: 'Phú Quý Shell',
    subtitle: 'Áo tắm liền thân tay loe cài nút vỏ sò',
    category: 'onepiece',
    categoryLabel: 'Áo tắm liền thân',
    mood: 'noir',
    moodLabel: 'Sắc sảo Noir',
    coverage: 'modest',
    coverageLabel: 'Kín đáo / Che bụng',
    fabricId: 'spf-swim',
    fabricShort: 'Tay loe · Nút vỏ sò ánh vàng',
    price: 890000,
    colors: [
      {
        name: 'Trắng ngọc',
        hex: '#F6F7F8',
        image: 'assets/images/real/bellsleeve-model.jpg',
        flatImage: 'assets/images/real/bellsleeve-flat.jpg'
      },
      {
        name: 'Đỏ rượu vang',
        hex: '#6E1D2B',
        image: 'assets/images/real/bellsleeve-flat.jpg',
        flatImage: 'assets/images/real/bellsleeve-flat.jpg',
        isFlat: true
      }
    ],
    sizes: ['S', 'M', 'L'],
    fitSpecs: {
      padding: 'Mút đúc cố định nâng nhẹ',
      silhouette: 'Tay loe thướt tha kết hợp cut-out giọt nước ngực',
      lining: 'Nút vỏ sò mạ ánh kim chống gỉ, lót 2 lớp kín đáo',
      fabric: 'SPF 40+ Sun-Protective Swim Knit'
    },
    isNew: false,
    isFeatured: true,
    soldCount: 310,
    image: 'assets/images/real/bellsleeve-model.jpg',
    flatImage: 'assets/images/real/bellsleeve-flat.jpg',
    description:
      'Thiết kế áo tắm liền thân tay loe đậm chất thơ của đảo biển Phú Quý, nhấn nhá bằng nút vỏ sò ánh kim ở cổ và khoảng cắt giọt nước mềm mại — sang trọng từ bãi biển đến hồ bơi resort.'
  }
];

export const MOMAID_MOODS = [
  {
    id: 'fresh',
    numeral: 'I',
    kicker: 'FREEDIVING & SUN',
    title: 'Coastal Tide',
    subtitle: 'Dài tay chống nắng SPF 40+, khóa kéo gọn sắc cho những ngày bơi lặn tự do.',
    moodFilter: 'fresh',
    image: 'assets/images/real/ziptide-model.jpg'
  },
  {
    id: 'classic',
    numeral: 'II',
    kicker: 'ISLAND FEMININITY',
    title: 'Sea Grass & Pearl',
    subtitle: 'Áo yếm khoen giữa, tay dài bolero và chân váy buộc tôn trọn nét mềm mại.',
    moodFilter: 'classic',
    image: 'assets/images/real/seagrass-model.jpg'
  },
  {
    id: 'disco',
    numeral: 'III',
    kicker: 'GOLDEN HOUR · PHÚ QUÝ',
    title: 'Afterglow Sun',
    subtitle: 'Sắc nắng hoàng hôn, khoen sao biển ánh kim và những đường viền cổ điển.',
    moodFilter: 'disco',
    image: 'assets/images/real/afterglow-model.jpg'
  }
];
