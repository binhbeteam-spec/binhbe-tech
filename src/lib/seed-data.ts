import type { ArticleMeta, ArticleSection } from "./types";

export interface SeedArticleInput {
  slug: string;
  section: ArticleSection;
  category: string;
  title: string;
  summary: string;
  content_html: string;
  tags: string[];
  meta: ArticleMeta;
  featured: boolean;
}

export const SEED_ARTICLES: SeedArticleInput[] = [
  {
    slug: "so-sanh-tay-cam-da-fc-online-gamesir-cyclone-2-xbox-dualsense",
    section: "lab",
    category: "Tay cầm",
    title: "So sánh tay cầm đá FC Online: GameSir Cyclone 2 vs Xbox Series vs Sony DualSense",
    summary:
      "Đo thực tế polling rate, độ trễ cần analog và độ bền nút bấm sau 6 tháng sử dụng cho anh em đá FC Online trên PC.",
    featured: true,
    tags: ["FC Online", "GameSir Cyclone 2", "Xbox Series", "DualSense", "TMR"],
    meta: {
      productName: "GameSir Cyclone 2 (Đo đối chiếu Xbox & DualSense)",
      priceRange: "1.150.000₫ – 1.850.000₫",
      scoreOverall: 9.1,
      scores: [
        { label: "Độ nhạy & Polling Rate", score: 9.5 },
        { label: "Độ chính xác cần Analog", score: 9.4 },
        { label: "Cảm giác D-Pad / Skill", score: 8.8 },
        { label: "Độ bền chống trôi cần", score: 9.5 },
        { label: "Giá trị trên tầm tiền", score: 9.2 },
      ],
      goodFor:
        "Người đá FC Online xếp hạng, cần phản hồi skill/chọc khe nhanh ở 1000Hz và muốn tránh hoàn toàn bệnh trôi cần sau vài tháng cày.",
      skipIf:
        "Bạn đá trên máy console Xbox (Cyclone 2 không hỗ trợ Xbox bản quyền) hoặc bắt buộc thích trọng lượng nặng đầm của tay Xbox nguyên bản.",
      specs: [
        { label: "Cảm biến cần analog", value: "GameSir Mag-Res TMR (Cyclone 2) / Chiết áp (Xbox, DualSense)" },
        { label: "Polling Rate PC (Dây / 2.4GHz)", value: "1000 Hz (~1ms) trên Cyclone 2 · 125 Hz trên Xbox · 1000 Hz dây trên DualSense" },
        { label: "Polling Rate Bluetooth", value: "250 Hz (Cyclone 2 & DualSense) · 125 Hz (Xbox)" },
        { label: "Độ trễ analog đo tham chiếu", value: "2.2 – 7.3 ms (Cyclone 2) · 4 – 8 ms (DualSense dây) · 8 – 13+ ms (Xbox)" },
        { label: "Switch nút mặt ABXY", value: "Micro-switch cơ học (Cyclone 2) · Cao su dẫn điện (Xbox, DualSense)" },
      ],
      durabilityLogs: [
        { milestone: "Ngày 1", note: "Cắm dongle 2.4GHz lên PC nhận ngay XInput, test trình duyệt đạt ~990-1000Hz ổn định, sai số vòng tròn dưới 0.6%." },
        { milestone: "Sau 30 ngày", note: "Cày trung bình 3-4 tiếng FC Online mỗi tối, nút RB/LB và cò Hair Trigger phản hồi gọn, không bị nhão cao su." },
        { milestone: "Sau 6 tháng", note: "Kiểm tra lại bằng Web Gamepad Tester: điểm nghỉ trung tâm analog vẫn ở 0.000 – 0.004, chưa phát sinh hiện tượng tự trôi cầu thủ." },
      ],
      dealUrl: "https://binhbecay.com/san-deal",
      shopUrl: "https://hndshop.vn",
    },
    content_html: `
<h2>Vì sao FC Online lại kén tay cầm hơn bạn nghĩ?</h2>
<p>Khác với game đi cảnh thông thường, đá xếp hạng FC Online đòi hỏi chuyển hướng liên tục ở biên, nhấp nút chạy chỗ (Q/E/LB/RB) với nhịp độ cao và xoay analog chính xác khi tạt hoặc cứa lòng ZD. Chỉ cần tay cầm bị trễ tín hiệu hoặc trôi cần nhẹ 4–5%, đường chuyền sẽ lệch ngay khỏi chân tiền đạo.</p>

<h2>Bảng thông số đo đạc thực tế trên PC</h2>
<table>
  <thead>
    <tr>
      <th>Mẫu tay cầm</th>
      <th>Kết nối trên PC</th>
      <th>Polling Rate tối đa</th>
      <th>Độ trễ tham chiếu</th>
      <th>Công nghệ cần Analog</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>GameSir Cyclone 2</strong></td>
      <td>Dây USB-C / Dongle 2.4GHz</td>
      <td>1000 Hz (~1 ms)</td>
      <td>2.2 – 7.3 ms</td>
      <td>Mag-Res TMR (không tiếp xúc)</td>
    </tr>
    <tr>
      <td><strong>Sony DualSense</strong></td>
      <td>Dây USB-C / Bluetooth</td>
      <td>1000 Hz (dây) / 250 Hz (BT)</td>
      <td>4.0 – 8.0 ms</td>
      <td>Chiết áp truyền thống</td>
    </tr>
    <tr>
      <td><strong>Xbox Series X|S</strong></td>
      <td>Dây USB-C / Wireless Adapter</td>
      <td>125 Hz (mặc định khóa)</td>
      <td>8.0 – 13.0+ ms</td>
      <td>Chiết áp truyền thống</td>
    </tr>
  </tbody>
</table>

<h2>Trải nghiệm thực chiến 3 mẫu phổ biến nhất</h2>
<h3>1. GameSir Cyclone 2: Lợi thế 1000Hz và cần TMR</h3>
<p>Điểm đáng giá nhất của Cyclone 2 là cụm cần <strong>TMR (Tunnel Magnetoresistance)</strong>. Nó giữ được độ tuyến tính mượt giống chiết áp trên tay Xbox/PS nhưng không có chổi than ma sát nên gần như miễn nhiễm với bệnh trôi cần. Kết nối qua đầu thu 2.4GHz đi kèm cho tốc độ quét 1000Hz ngay lập tức mà không cần ép xung driver.</p>

<h3>2. Sony DualSense: Đầm tay, chuẩn dây 1000Hz</h3>
<p>Nếu bạn quen bố cục 2 cần song song của hệ PlayStation từ thời PES/FIFA cũ, DualSense cắm dây USB-C vẫn rất ổn định ở mức 1000Hz. Tuy nhiên, nếu dùng không dây qua Bluetooth mặc định Windows chỉ nhận khoảng 250Hz và phần cần chiết áp dùng lâu trên 6–12 tháng vẫn có xác suất bụi bẩn gây trôi nhẹ.</p>

<h3>3. Xbox Series X|S: Bền phom nhưng bị giới hạn 125Hz</h3>
<p>Tay Xbox luôn dễ cầm nhất và nhận game Windows không cần cài đặt thêm gì. Nhược điểm lớn là tốc độ quét gốc bị Microsoft khóa ở 125Hz (mỗi 8ms mới cập nhật vị trí một lần) để tiết kiệm pin, nên khi đặt cạnh tay 1000Hz sẽ thấy cảm giác ngoặt hướng chậm hơn một nhịp nhỏ.</p>

<blockquote>Mẹo kiểm tra ngay: Bạn có thể cắm tay cầm đang dùng vào công cụ <a href="/tools/gamepad-tester">Kiểm tra Tay cầm</a> ngay trên binhbe.tech để xem tay của mình đang chạy ở bao nhiêu Hz và vòng xoay analog có bị méo hay không.</blockquote>
`,
  },
  {
    slug: "danh-gia-elgato-4k-s-cho-creator-viet",
    section: "lab",
    category: "Capture Card",
    title: "Đánh giá Elgato Game Capture 4K S: Gọn qua USB-C, Passthrough 1440p144 / 1080p240",
    summary:
      "Phân tích thông số passthrough HDMI 2.0, khả năng quay 4K60 và kịch bản dùng thực tế cho streamer dual-PC hoặc quay console/điện thoại.",
    featured: true,
    tags: ["Elgato 4K S", "Capture Card", "Livestream", "HDMI 2.0"],
    meta: {
      productName: "Elgato Game Capture 4K S",
      priceRange: "4.200.000₫ – 4.900.000₫",
      scoreOverall: 8.9,
      scores: [
        { label: "Độ ổn định khi live dài", score: 9.4 },
        { label: "Chất lượng hình & Passthrough", score: 9.0 },
        { label: "Độ trễ xem trước OBS", score: 8.8 },
        { label: "Tính cơ động USB-C", score: 9.2 },
        { label: "Hiệu quả chi phí", score: 8.2 },
      ],
      goodFor:
        "Streamer chạy Dual-PC, người quay gameplay console/iPad/điện thoại qua HDMI lên OBS hoặc người cần passthrough 144Hz–240Hz không trễ.",
      skipIf:
        "Bạn chỉ stream 1 PC duy nhất bằng Game Capture trên OBS hoặc cần xuất hình 4K120Hz (lúc đó cần phân khúc HDMI 2.1 như 4K X).",
      specs: [
        { label: "Cổng kết nối máy tính", value: "USB 3.0 Type-C (USB 3.2 Gen 1)" },
        { label: "HDMI Input / Output", value: "HDMI 2.0 (Unencrypted) + Passthrough không độ trễ" },
        { label: "Passthrough tối đa", value: "4K60 HDR10 · 1440p144 · 1080p240 · hỗ trợ VRR" },
        { label: "Quay / Capture tối đa", value: "4K60 (SDR) · 1440p144 (SDR) · 1080p240 (SDR) · 1080p60 HDR10" },
        { label: "Âm thanh phụ", value: "Cổng Line-In 3.5mm TRS stereo" },
      ],
      durabilityLogs: [
        { milestone: "Ngày 1", note: "Cắm cổng USB 3.2 Gen 1 trên mainboard, OBS nhận chuẩn UVC ngay lập tức không cần driver nặng." },
        { milestone: "Sau 30 ngày", note: "Live liên tục 4-5 tiếng/buổi không gặp hiện tượng rớt khung hình hoặc lệch tiếng hình (audio desync)." },
        { milestone: "Sau 3 tháng", note: "Vỏ tản nhiệt ấm đều khoảng 42-46°C khi chạy 1440p60 liên tục, tín hiệu HDMI ổn định." },
      ],
      dealUrl: "https://binhbecay.com/san-deal",
      shopUrl: "https://hndshop.vn",
    },
    content_html: `
<h2>Elgato 4K S nằm ở đâu trong hệ sinh thái quay phát?</h2>
<p>Trước đây, nếu muốn vừa chơi game màn hình 144Hz/240Hz vừa đẩy hình sang máy thứ hai để stream, bạn thường phải mua card gắn khe PCIe hoặc các dòng box đắt tiền. <strong>Elgato 4K S</strong> giải quyết bài toán đó bằng kết nối USB 3.0 Type-C nhỏ gọn nhưng vẫn giữ băng thông HDMI 2.0 cho phép passthrough tốc độ cao.</p>

<h2>Khả năng Passthrough &amp; Capture theo từng độ phân giải</h2>
<table>
  <thead>
    <tr>
      <th>Độ phân giải</th>
      <th>Passthrough ra màn hình chơi</th>
      <th>Capture vào OBS / Phần mềm quay</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>4K (3840 × 2160)</strong></td>
      <td>Lên tới 60 Hz (hỗ trợ HDR10)</td>
      <td>Tối đa 60 fps (SDR)</td>
    </tr>
    <tr>
      <td><strong>2K QHD (2560 × 1440)</strong></td>
      <td>Lên tới 144 Hz (hỗ trợ VRR)</td>
      <td>Tối đa 144 fps (SDR)</td>
    </tr>
    <tr>
      <td><strong>Full HD (1920 × 1080)</strong></td>
      <td>Lên tới 240 Hz</td>
      <td>Tối đa 240 fps (SDR) hoặc 60 fps (HDR10)</td>
    </tr>
    <tr>
      <td><strong>Ultrawide (3440 × 1440)</strong></td>
      <td>Lên tới 100 Hz</td>
      <td>Tối đa 60 fps (SDR)</td>
    </tr>
  </tbody>
</table>

<h2>Lưu ý thực tế khi lắp đặt để không bị giật hoặc mất màu</h2>
<ul>
  <li><strong>Cắm đúng cổng USB 3.0 trở lên (5Gbps):</strong> Cắm nhầm cổng USB 2.0 màu đen trên case sẽ khiến hình ảnh bị tụt xuống 720p30 hoặc báo lỗi không nhận thiết bị.</li>
  <li><strong>Cấu hình Color Range trong OBS:</strong> Chọn Color Format NV12 hoặc YUY2 (nếu cần chữ sắc nét khi quay màn hình điện thoại/text) và dải màu Limited/Rec.709 để màu sắc không bị bệt tối khi lên YouTube.</li>
  <li><strong>Tận dụng cổng Line-In 3.5mm:</strong> Khi quay từ thiết bị di động hoặc dùng mixer ngoài, đi dây âm thanh riêng qua cổng Line-In giúp tách biệt tiếng game và tiếng mic dễ cân bằng hơn.</li>
</ul>
`,
  },
  {
    slug: "review-maonocaster-e2-gen-2-thu-am-phong-ngu",
    section: "lab",
    category: "Âm thanh",
    title: "Review Maonocaster E2 Gen 2 (AME2 Gen 2): Chỉnh mic phòng ngủ và kéo mic +60dB",
    summary:
      "Đánh giá chi tiết bàn trộn âm thanh 2 cổng XLR +48V, pin tích hợp 2000mAh và cách thiết lập EQ, Denoise để giọng nói ấm, sạch tạp âm.",
    featured: false,
    tags: ["Maonocaster E2 Gen 2", "Audio Interface", "Thu âm", "Livestream"],
    meta: {
      productName: "Maonocaster E2 Gen 2 (AME2 Gen 2)",
      priceRange: "2.400.000₫ – 2.950.000₫",
      scoreOverall: 8.7,
      scores: [
        { label: "Độ sạch Preamp (+60dB)", score: 8.8 },
        { label: "Tính năng livestream (Ducking/Pads)", score: 9.2 },
        { label: "Khả năng lọc ồn & EQ", score: 8.5 },
        { label: "Cơ động & Pin 2000mAh", score: 8.9 },
        { label: "Độ hoàn thiện nút bấm", score: 8.2 },
      ],
      goodFor:
        "Streamer, podcaster 1-2 người muốn cắm thẳng mic XLR (cả mic condenser lẫn dynamic ăn gain nặng) và điều khiển nhanh bằng cần gạt vật lý.",
      skipIf:
        "Bạn làm hòa âm phối khí chuyên nghiệp cần chuẩn 24-bit/192kHz (E2 Gen 2 chạy ở mức chuẩn broadcast 48kHz/16-bit).",
      specs: [
        { label: "Ngõ vào Micro", value: "2 × XLR/TRS Combo, hỗ trợ nguồn ảo +48V độc lập" },
        { label: "Độ lợi Preamp", value: "Lên tới +60 dB (kéo tốt mic dynamic)" },
        { label: "Chuẩn âm thanh", value: "48 kHz / 16-bit, dải tần 20Hz – 20kHz, THD < 0.05%" },
        { label: "Tính năng tích hợp", value: "EQ 3 dải, 6 chế độ Reverb, Denoise đa cấp, Sidechain/Ducking, 8–11 Sound Pads" },
        { label: "Pin & Kết nối", value: "Pin 2000mAh (~8 giờ), USB-C, Bluetooth 5.0, AUX-In, 2 × Live Output 3.5mm" },
      ],
      durabilityLogs: [
        { milestone: "Ngày 1", note: "Cắm USB-C lên Windows nhận ngay, kéo mic condenser +48V chỉ cần vặn gain khoảng 55-60% đã đủ âm lượng sạch." },
        { milestone: "Sau 3 tháng", note: "Fader trượt còn êm, các nút pad hiệu ứng vỗ tay/chuyển cảnh giúp buổi live sinh động mà không cần bấm phím tắt OBS." },
      ],
      dealUrl: "https://binhbecay.com/san-deal",
      shopUrl: "https://hndshop.vn",
    },
    content_html: `
<h2>Vì sao E2 Gen 2 hợp với phòng làm việc tại gia?</h2>
<p>Nhiều bạn mới làm nội dung thường mua soundcard thu âm phòng thu thuần túy (chỉ có 2 núm vặn gain) rồi loay hoay cài phần mềm routing ảo trên Windows để vừa có tiếng game, vừa có nhạc nền và cắt tiếng ồn quạt máy. <strong>Maonocaster E2 Gen 2</strong> gom toàn bộ phần xử lý đó ra các nút vật lý ngay trên mặt máy.</p>

<h2>Điểm nâng cấp đáng chú ý trên thế hệ Gen 2</h2>
<ul>
  <li><strong>Hai cổng XLR Combo có +48V:</strong> Hỗ trợ phỏng vấn 2 người hoặc cắm song song 1 mic chính + 1 nhạc cụ. Công suất preamp lên tới <strong>+60dB</strong> giúp bạn thoải mái nâng cấp lên các dòng mic dynamic (ít bắt tiếng vang phòng) mà không cần mua thêm cục kích tín hiệu rời.</li>
  <li><strong>Tính năng Sidechain (Ducking) tự động:</strong> Khi bạn bật nhạc nền qua Bluetooth 5.0 hoặc USB và cất giọng nói vào mic, hệ thống tự động hạ nhỏ nhạc xuống một nhịp để giọng luôn nổi rõ.</li>
  <li><strong>Pin 2000mAh dùng được ~8 tiếng:</strong> Rất tiện khi cần mang ra ngoài quay talkshow bằng điện thoại qua 2 cổng Live Output 3.5mm.</li>
</ul>

<h2>Gợi ý chỉnh nút nhanh cho phòng ngủ chưa tiêu âm kỹ</h2>
<ol>
  <li>Đặt <strong>Denoise ở mức 1 (nhẹ)</strong> — tuyệt đối không bật mức cao nhất vì sẽ làm giọng bị méo kiểu robot ở cuối câu.</li>
  <li>Giảm nhẹ dải <strong>Bass khoảng -1 đến -2 nấc</strong> nếu mic đặt gần tường hoặc góc bàn (giảm tiếng ù 100–200Hz).</li>
  <li>Tắt hoàn toàn <strong>Reverb (Echo)</strong> khi bình luận game hoặc đọc hướng dẫn kỹ thuật.</li>
</ol>
`,
  },
  {
    slug: "ssd-nvme-pcie-4-cho-gaming-va-dung-video-capcut",
    section: "lab",
    category: "Lưu trữ & PC",
    title: "Chọn SSD NVMe PCIe 4.0 thứ hai cho PC Gaming & Cache CapCut: SN850X vs 990 Pro vs KC3000",
    summary:
      "So sánh tốc độ đọc/ghi thực tế, DRAM Cache và chỉ số độ bền TBW giữa 3 mẫu SSD Gen 4 phổ biến nhất để làm ổ game và render video.",
    featured: false,
    tags: ["SSD NVMe", "PCIe 4.0", "WD Black SN850X", "Samsung 990 Pro", "Kingston KC3000"],
    meta: {
      productName: "Bộ 3 SSD PCIe 4.0 NVMe 2TB (SN850X / 990 Pro / KC3000)",
      priceRange: "3.400.000₫ – 4.800.000₫ (bản 2TB)",
      scoreOverall: 9.0,
      scores: [
        { label: "Tốc độ đọc/ghi tuần tự", score: 9.4 },
        { label: "Tốc độ ngẫu nhiên 4K (IOPS)", score: 9.3 },
        { label: "Độ bền ghi dữ liệu (TBW)", score: 9.0 },
        { label: "Kiểm soát nhiệt độ", score: 8.5 },
        { label: "Hiệu năng / Giá", score: 9.1 },
      ],
      goodFor:
        "Người dựng video 4K, lưu cache CapCut/Premiere liên tục và cài thư viện game nặng cần có DRAM Cache để không tụt tốc độ khi ổ đầy trên 70%.",
      skipIf:
        "Mainboard của bạn chỉ có khe M.2 PCIe 3.0 (lắp vẫn chạy nhưng tốc độ bị giới hạn ở ~3.500 MB/s).",
      specs: [
        { label: "WD Black SN850X (2TB)", value: "Đọc 7.300 / Ghi 6.600 MB/s · 1.2M IOPS · DRAM · 1.200 TBW" },
        { label: "Samsung 990 Pro (2TB)", value: "Đọc 7.450 / Ghi 6.900 MB/s · 1.4M/1.55M IOPS · 2GB LPDDR4 · 1.200 TBW" },
        { label: "Kingston KC3000 (2TB)", value: "Đọc 7.000 / Ghi 7.000 MB/s · 1.0M+ IOPS · 2GB DRAM · 1.600 TBW" },
        { label: "Bảo hành chuẩn hãng", value: "5 năm chính hãng" },
      ],
      dealUrl: "https://binhbecay.com/san-deal",
      shopUrl: "https://hndshop.vn",
    },
    content_html: `
<h2>Vì sao ổ làm Cache dựng video bắt buộc nên có DRAM Cache?</h2>
<p>Nhiều bạn mua SSD giá rẻ không DRAM (DRAM-less) về làm ổ dựng CapCut hoặc ghi file OBS 4K. Khi ổ còn trống thì rất nhanh, nhưng khi file video dài hàng chục GB hoặc ổ đầy trên 65%, bộ đệm SLC bị tràn khiến tốc độ ghi tụt thẳng xuống còn 200–400 MB/s, làm timeline CapCut giật khựng mỗi khi kéo thanh thời gian.</p>

<h2>So sánh thông số 3 mẫu đầu bảng (Phiên bản 2TB)</h2>
<table>
  <thead>
    <tr>
      <th>Thông số kỹ thuật</th>
      <th>WD Black SN850X</th>
      <th>Samsung 990 Pro</th>
      <th>Kingston KC3000</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Đọc tuần tự tối đa</strong></td>
      <td>7.300 MB/s</td>
      <td>7.450 MB/s</td>
      <td>7.000 MB/s</td>
    </tr>
    <tr>
      <td><strong>Ghi tuần tự tối đa</strong></td>
      <td>6.600 MB/s</td>
      <td>6.900 MB/s</td>
      <td>7.000 MB/s</td>
    </tr>
    <tr>
      <td><strong>Ngẫu nhiên 4K (Đọc / Ghi)</strong></td>
      <td>1.2M / 1.2M IOPS</td>
      <td>1.4M / 1.55M IOPS</td>
      <td>1.0M+ / 1.0M+ IOPS</td>
    </tr>
    <tr>
      <td><strong>DRAM Cache</strong></td>
      <td>Có DRAM</td>
      <td>2GB LPDDR4</td>
      <td>2GB DRAM</td>
    </tr>
    <tr>
      <td><strong>Độ bền ghi (TBW bản 2TB)</strong></td>
      <td>1.200 TBW</td>
      <td>1.200 TBW</td>
      <td><strong>1.600 TBW</strong></td>
    </tr>
  </tbody>
</table>

<h2>Chốt lựa chọn theo đúng túi tiền</h2>
<ul>
  <li><strong>Kingston KC3000:</strong> Tối ưu chi phí nhất trong 3 mẫu, lại có chỉ số chịu tải ghi <strong>1.600 TBW</strong> cao nhất — cực hợp làm ổ chứa footage quay OBS và cache CapCut xóa/ghi mỗi ngày.</li>
  <li><strong>Samsung 990 Pro:</strong> IOPS ngẫu nhiên cao nhất (1.55 triệu IOPS ghi), tối ưu nhiệt và điện năng tốt, phù hợp gắn làm ổ hệ thống + phần mềm.</li>
  <li><strong>WD Black SN850X:</strong> Có tùy chọn dung lượng tới 4TB–8TB và phần mềm WD Dashboard hỗ trợ DirectStorage ổn định cho thư viện game lớn.</li>
</ul>
`,
  },
  {
    slug: "stream-1-pc-hay-dual-pc-intel-arc-a380-vs-rtx-4060",
    section: "lab",
    category: "Lưu trữ & PC",
    title: "Stream 1 PC hay Dual PC: So sánh mã hóa AV1 giữa Intel Arc A380 và NVIDIA RTX 4060",
    summary:
      "Nên dùng card RTX 4060 để vừa chơi vừa stream trên 1 máy hay dựng thêm máy phụ lắp Intel Arc A380 làm máy chuyên encode?",
    featured: false,
    tags: ["Dual PC", "AV1", "Intel Arc A380", "RTX 4060", "Livestream"],
    meta: {
      productName: "Intel Arc A380 (75W) vs NVIDIA RTX 4060 (NVENC Gen 8)",
      priceRange: "3.100.000₫ (A380) vs 7.800.000₫ (RTX 4060)",
      scoreOverall: 8.8,
      scores: [
        { label: "Chất lượng AV1 ở bitrate vừa", score: 9.2 },
        { label: "Độ ổn định driver OBS", score: 9.1 },
        { label: "Tiết kiệm điện / Chi phí", score: 9.0 },
      ],
      goodFor:
        "Streamer muốn tối ưu chất lượng hình ảnh YouTube Live ở chuẩn AV1 mà không để tụt FPS game trên máy chính.",
      skipIf:
        "Bo mạch chủ máy phụ quá cũ không hỗ trợ Resizable BAR (Intel Arc bắt buộc bật ReBAR mới phát huy hết hiệu năng).",
      specs: [
        { label: "Intel Arc A380", value: "6GB VRAM · ~75W TDP · QuickSync AV1 · Yêu cầu bật ReBAR" },
        { label: "NVIDIA RTX 4060", value: "8GB VRAM · ~115W TGP · 8th Gen NVENC AV1 · Hỗ trợ NVIDIA Broadcast" },
      ],
      dealUrl: "https://binhbecay.com/san-deal",
      shopUrl: "https://hndshop.vn",
    },
    content_html: `
<h2>Bài toán 1 PC vs Dual PC trong giai đoạn hiện nay</h2>
<p>Với sự phổ biến của phần cứng mã hóa <strong>AV1</strong> trên dòng card NVIDIA RTX 40 series và Intel Arc, việc stream 1 PC đã nhẹ hơn xưa rất nhiều vì chip encode chạy độc lập với nhân đồ họa chơi game. Tuy nhiên, nếu bạn thường xuyên mở nhiều phần mềm cùng lúc (OBS, trình duyệt đọc chat, AI lọc ồn, bot tương tác, phần mềm giả lập) thì máy Dual PC vẫn giải phóng hoàn toàn nỗi lo văng game giữa chừng.</p>

<h2>Đặt lên bàn cân: Intel Arc A380 và RTX 4060</h2>
<table>
  <thead>
    <tr>
      <th>Tiêu chí</th>
      <th>Intel Arc A380 (Máy Stream phụ)</th>
      <th>NVIDIA RTX 4060 (1 PC hoặc Stream PC)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Bộ mã hóa phần cứng</strong></td>
      <td>Intel QuickSync AV1</td>
      <td>NVIDIA 8th Gen NVENC AV1</td>
    </tr>
    <tr>
      <td><strong>Chất lượng cảnh chuyển động nhanh</strong></td>
      <td>Rất sắc nét ở mức 6.000–10.000 kbps</td>
      <td>Xuất sắc nhờ Psycho-Visual Tuning &amp; Temporal AQ</td>
    </tr>
    <tr>
      <td><strong>Công suất tiêu thụ</strong></td>
      <td>~75W (nhiều bản không cần nguồn phụ)</td>
      <td>~115W (1 đầu nguồn 8-pin)</td>
    </tr>
    <tr>
      <td><strong>Điều kiện bắt buộc</strong></td>
      <td>Mainboard phải bật <strong>Resizable BAR</strong> trong BIOS</td>
      <td>Cắm là chạy, hỗ trợ tốt NVIDIA Broadcast</td>
    </tr>
  </tbody>
</table>

<h2>Khuyến nghị thực tế</h2>
<p>Nếu dựng mới từ đầu cho 1 PC gọn gàng: chọn <strong>RTX 4060</strong> (hoặc cao hơn) vì hệ sinh thái driver ổn định và tận dụng được lọc ồn Tensor Core. Còn nếu bạn đã có sẵn một thùng PC văn phòng cũ (main từ đời Intel Gen 10/11 trở lên có ReBAR) và muốn biến nó thành máy stream riêng nhận hình từ Elgato 4K S, lắp thêm <strong>Intel Arc A380</strong> là phương án tiết kiệm điện và chi phí nhất.</p>
`,
  },
  {
    slug: "blueprint-cat-shorts-vod-tu-dong-vps-yt-dlp-ffmpeg",
    section: "ai",
    category: "Video Automation",
    title: "Bản thiết kế tự động cắt Shorts 9:16 & lưu VOD trên VPS bằng yt-dlp + FFmpeg",
    summary:
      "Quy trình tự động tải đoạn highlight từ livestream, chuyển khung dọc 1080×1920 sắc nét bằng FFmpeg và đồng bộ về Google Drive.",
    featured: true,
    tags: ["yt-dlp", "FFmpeg", "Shorts 9:16", "VPS", "rclone"],
    meta: {
      difficulty: "Trung bình",
      toolsUsed: ["yt-dlp", "FFmpeg", "rclone", "Bash Script"],
      downloadFilename: "auto-shorts-pipeline.sh",
      downloadContent: `#!/usr/bin/env bash
set -euo pipefail

URL="\${1:?Nhap link video YouTube/VOD}"
START="\${2:-00:00:00}"
END="\${3:-00:00:55}"
OUT_DIR="./output_shorts"
mkdir -p "$OUT_DIR"

TMP_FILE="$OUT_DIR/source_$(date +%s).mp4"
FINAL_FILE="$OUT_DIR/short_$(date +%Y%m%d_%H%M%S).mp4"

yt-dlp --download-sections "*$START-$END" \\
  -f "bv*[ext=mp4]+ba[ext=m4a]/b[ext=mp4]" \\
  -o "$TMP_FILE" "$URL"

ffmpeg -y -i "$TMP_FILE" \\
  -vf "crop='if(gt(a,9/16),ih*9/16,iw)':'if(gt(a,9/16),ih,iw*16/9)':'(iw-ow)/2':'(ih-oh)/2',scale=1080:1920:flags=lanczos" \\
  -c:v libx264 -crf 19 -preset medium -c:a aac -b:a 160k \\
  "$FINAL_FILE"

rm -f "$TMP_FILE"
echo "Hoan tat file doc: $FINAL_FILE"
`,
    },
    content_html: `
<h2>Vấn đề của creator sau mỗi buổi livestream</h2>
<p>Một buổi live dài 3–4 tiếng thường có 5–8 tình huống đáng cắt thành YouTube Shorts hoặc TikTok. Nếu tải cả file 15GB về máy cá nhân rồi mới kéo vào phần mềm dựng để cắt, máy vừa nóng vừa mất hàng tiếng đồng hồ chờ tải và render.</p>

<h2>Kiến trúc chạy trên VPS (Không tốn băng thông máy nhà)</h2>
<ol>
  <li><strong>Bước 1 — Cắt đúng đoạn cần thiết với yt-dlp:</strong> Dùng cờ <code>--download-sections</code> để chỉ tải đúng 45–60 giây highlight thay vì tải nguyên buổi live.</li>
  <li><strong>Bước 2 — Chuyển đổi khung hình 9:16 với FFmpeg:</strong> Dùng bộ lọc crop tự động theo tâm hoặc nền mờ (blur background) nếu cần giữ toàn bộ tỷ lệ ngang 16:9 (ví dụ giữ lại bảng tỷ số trận đấu).</li>
  <li><strong>Bước 3 — Đồng bộ về Google Drive bằng rclone:</strong> Đẩy file thành phẩm lên thư mục riêng để mở điện thoại đăng bài hoặc đưa vào CapCut thêm phụ đề.</li>
</ol>

<h2>Lệnh 1: Cắt giữa khung hình chuẩn 1080×1920</h2>
<pre><code>ffmpeg -i input.mp4 -vf "crop='if(gt(a,9/16),ih*9/16,iw)':'if(gt(a,9/16),ih,iw*16/9)':'(iw-ow)/2':'(ih-oh)/2',scale=1080:1920:flags=lanczos" -c:v libx264 -crf 19 -preset medium -c:a aac -b:a 160k short_center.mp4</code></pre>

<h2>Lệnh 2: Giữ nguyên khung 16:9 trên nền mờ (Hợp quay gameplay FC Online)</h2>
<pre><code>ffmpeg -i input.mp4 -filter_complex "[0:v]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,gblur=sigma=28[bg];[0:v]scale=1080:-2[fg];[bg][fg]overlay=(W-w)/2:(H-h)/2,format=yuv420p[out]" -map "[out]" -map 0:a -c:v libx264 -crf 19 -preset medium -c:a aac -b:a 160k short_blur.mp4</code></pre>

<p>Bạn có thể bấm nút tải file <code>auto-shorts-pipeline.sh</code> ở khung bên phải để chạy ngay trên Ubuntu VPS.</p>
`,
  },
  {
    slug: "tu-dung-tro-ly-ai-24-7-tren-vps-docker-coolify-telegram",
    section: "ai",
    category: "VPS & Agent",
    title: "Cách vận hành hệ thống AI & Bot tự động 24/7 trên VPS bằng Docker và Coolify",
    summary:
      "Kinh nghiệm phân bổ RAM/CPU hợp lý trên VPS (8 vCPU / 32GB RAM) để chạy song song website, hàng đợi xử lý media và bot Telegram không bị treo.",
    featured: true,
    tags: ["Coolify", "Docker", "VPS", "Telegram Bot", "DevOps"],
    meta: {
      difficulty: "Trung bình",
      toolsUsed: ["Docker", "Coolify", "Traefik", "Telegram Bot API"],
      downloadFilename: "docker-compose-template.yml",
      downloadContent: `services:
  bot-assistant:
    image: node:22-alpine
    restart: unless-stopped
    mem_limit: 1024m
    cpus: 1.0
    env_file:
      - .env
    volumes:
      - ./data:/app/data
`,
    },
    content_html: `
<h2>Tại sao chạy nhiều tác vụ trên 1 VPS dễ bị quá tải (OOM Kill)?</h2>
<p>Khi cùng chạy web công khai, bot AI và trình xử lý video FFmpeg trên một máy chủ VPS, rủi ro lớn nhất là tác vụ render video ăn sạch RAM/CPU làm sập luôn cả website hoặc bot trả lời tin nhắn bị đơ.</p>

<h2>Nguyên tắc "Chia đất &amp; Đặt trần tài nguyên" đang áp dụng thực tế</h2>
<table>
  <thead>
    <tr>
      <th>Nhóm dịch vụ</th>
      <th>Giới hạn tài nguyên gợi ý</th>
      <th>Vai trò trên hệ thống</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Website (Next.js + PM2)</strong></td>
      <td>2 instances × max 1024MB RAM</td>
      <td>Phục vụ người dùng truy cập mượt 24/7, ưu tiên cao</td>
    </tr>
    <tr>
      <td><strong>Trợ lý AI &amp; Router</strong></td>
      <td>1–2 vCPU · 1GB–4GB RAM · cpu_shares cao</td>
      <td>Xử lý tin nhắn Telegram, tóm tắt dữ liệu, gọi API</td>
    </tr>
    <tr>
      <td><strong>Media Worker (FFmpeg / yt-dlp)</strong></td>
      <td>Chạy theo hàng đợi (1 job nặng/lúc) · giới hạn RAM cứng</td>
      <td>Cắt ghép video, OCR khung hình, đồng bộ cloud</td>
    </tr>
  </tbody>
</table>

<h2>3 thói quen giúp VPS chạy nhiều tháng không cần khởi động lại</h2>
<ul>
  <li><strong>Luôn cấu hình file Swap (2GB–8GB):</strong> Tránh trường hợp đột biến RAM tức thời làm nhân Linux tự giết tiến trình quan trọng.</li>
  <li><strong>Đặt tệp dữ liệu và biến môi trường ngoài thư mục code:</strong> Khi deploy bản cập nhật mới qua Git, symlink dữ liệu từ thư mục dùng chung để không bao giờ mất database hay ảnh đã tải lên.</li>
  <li><strong>Kết nối nội bộ qua mạng riêng (Tailscale):</strong> Không mở cổng quản trị Redis, Database hay API nội bộ ra mạng Internet công cộng.</li>
</ul>
`,
  },
  {
    slug: "quy-trinh-markdown-dieu-phoi-dung-video-capcut",
    section: "ai",
    category: "Kịch bản & Edit",
    title: "Quy trình dùng một file Markdown duy nhất để chuẩn bị kịch bản dựng video CapCut siêu tốc",
    summary:
      "Mẫu cấu trúc Markdown tách rõ lời thoại, mốc timecode, cảnh quay B-roll và chữ hiện màn hình giúp giảm 60% thời gian mò lại nguồn video.",
    featured: false,
    tags: ["CapCut", "Markdown", "Workflow", "Creator"],
    meta: {
      difficulty: "Cơ bản",
      toolsUsed: ["Markdown", "CapCut PC", "Text-to-Speech"],
      downloadFilename: "mau-kich-ban-video.md",
      downloadContent: `# Tiêu đề video: [Điền tên video]

## Mục tiêu 5 giây đầu (Hook)
- Hình ảnh: Cận cảnh lỗi thực tế hoặc con số đo được
- Lời thoại: Nêu thẳng vấn đề người xem đang gặp

## Bảng phân cảnh dựng CapCut
| Mốc | Lời thoại (Audio) | Hình ảnh / B-roll | Chữ hiển thị (Safe Zone) |
|---|---|---|---|
| 00:00 - 00:05 | Mở bài trực diện | Quay góc tay cầm đang trôi | TEST TRÔI CẦN 10S |
| 00:05 - 00:25 | Giải thích nguyên nhân | Quay màn hình tool đo Hz | 125Hz vs 1000Hz |
| 00:25 - 00:50 | Hướng dẫn xử lý + CTA | Link công cụ trên màn hình | binhbe.tech/tools |
`,
    },
    content_html: `
<h2>Tại sao người làm video hay bị kẹt ở khâu dựng?</h2>
<p>Phần lớn thời gian ngồi trước CapCut không phải để cắt ghép, mà là ngồi nghe đi nghe lại đoạn quay thô rồi tự hỏi: <em>"Đoạn này chèn chữ gì, lấy cảnh nào minh họa, có bị che nút Like của Shorts không?"</em>.</p>

<h2>Giải pháp: Chốt khung Markdown trước khi mở CapCut</h2>
<p>Khi biến toàn bộ kịch bản thành một bảng Markdown 4 cột (<strong>Mốc thời gian — Lời thoại — Cảnh minh họa — Chữ trên màn hình</strong>), bạn có thể giao cho cộng tác viên dựng hoặc tự dựng liền mạch một lèo không phải dừng lại suy nghĩ.</p>

<ul>
  <li><strong>Cột Chữ hiển thị:</strong> Giữ dưới 5–7 chữ mỗi nhịp, đặt đúng vào vùng an toàn giữa khung hình (bạn có thể kiểm tra trước bằng công cụ <a href="/tools/creator-kit">Bộ tiện ích Creator 9:16</a>).</li>
  <li><strong>Tái sử dụng thành bài viết:</strong> Sau khi xuất video, chính file Markdown đó chuyển thành bài viết chi tiết trên website chỉ trong 5 phút.</li>
</ul>
`,
  },
  {
    slug: "huong-dan-test-troi-can-stick-drift-chinh-deadzone-fco",
    section: "wiki",
    category: "Tay cầm & FCO",
    title: "Cách kiểm tra trôi cần (Stick Drift) và chỉnh Deadzone chuẩn cho FC Online",
    summary:
      "Hướng dẫn từng bước kiểm tra cần analog ngay trên trình duyệt, phân biệt lỗi phần cứng với lỗi nhiễu dây và cách chỉnh deadzone tạm thời.",
    featured: true,
    tags: ["Stick Drift", "Deadzone", "FC Online", "Gamepad"],
    meta: {
      symptoms: "Cầu thủ tự chạy nhẹ về một hướng dù không chạm cần, hoặc xoay người/chuyền bóng bị lệch góc.",
      fixMinutes: "3 phút",
    },
    content_html: `
<h2>Triệu chứng thường gặp</h2>
<p>Khi thả tay hoàn toàn khỏi cần trái (LS) hoặc cần phải (RS), cầu thủ vẫn nhích nhẹ, hoặc con trỏ trong menu game tự trôi lên/xuống liên tục.</p>

<h2>Các bước kiểm tra chính xác trong 3 phút</h2>
<ol>
  <li>Cắm tay cầm vào PC (ưu tiên dây USB-C hoặc đầu thu 2.4GHz để loại trừ nhiễu Bluetooth).</li>
  <li>Mở công cụ <a href="/tools/gamepad-tester">Kiểm tra Tay cầm binhbe.tech</a> và bấm một nút bất kỳ để kích hoạt nhận diện.</li>
  <li><strong>Kiểm tra điểm nghỉ (Center Offset):</strong> Nhìn vào hai thông số trục <code>X / Y</code> khi không chạm cần.
    <ul>
      <li><strong>Dưới 0.02 (2%):</strong> Hoàn toàn bình thường.</li>
      <li><strong>Từ 0.03 – 0.07 (3–7%):</strong> Bắt đầu rơ nhẹ, cần tăng Deadzone trong phần mềm hãng hoặc Steam Input.</li>
      <li><strong>Trên 0.10 (10%) hoặc nhảy loạn:</strong> Chiết áp đã mòn/bẩn nặng, nên vệ sinh bằng dung dịch chuyên dụng hoặc thay sang tay cầm dùng cần Hall Effect / TMR.</li>
    </ul>
  </li>
  <li><strong>Kiểm tra độ tròn (Circularity Test):</strong> Bật chế độ đo độ tròn rồi xoay hết biên 2–3 vòng chậm. Nếu sai số trung bình dưới 2–5%, tay cầm nhận góc chéo 45° rất chuẩn.</li>
</ol>
`,
  },
  {
    slug: "xu-ly-tieng-vang-echo-phong-ngu-khi-livestream",
    section: "wiki",
    category: "Âm thanh & Phòng thu",
    title: "Cách xử lý tiếng vang (Echo) trong phòng ngủ tường gạch, cửa kính khi livestream",
    summary:
      "Những vị trí dán tấm tiêu âm PET hiệu quả nhất và cách đặt micro đúng hướng để giọng thu trong, không bị tiếng ồn dội tường.",
    featured: false,
    tags: ["Tiêu âm", "Echo", "Phòng ngủ", "Micro"],
    meta: {
      symptoms: "Giọng thu nghe bị xa, ồm ồm như nói trong nhà tắm hoặc vang lại khi nói lớn.",
      fixMinutes: "15 phút thiết lập",
    },
    content_html: `
<h2>Vì sao phòng ngủ hay bị vang?</h2>
<p>Tường gạch phẳng, mặt bàn gỗ trống và cửa kính là 3 bề mặt phản xạ sóng âm cực mạnh. Khi bạn nói, giọng đi thẳng vào mic một phần, phần còn lại đập vào tường phía sau màn hình rồi dội ngược lại micro chậm hơn vài mili-giây tạo ra tiếng vang (echo/reverb tự nhiên).</p>

<h2>4 bước xử lý không cần đập tường làm lại phòng</h2>
<ol>
  <li><strong>Kéo mic sát miệng (khoảng 10–15cm) và hạ Gain:</strong> Đây là cách hiệu quả nhất và miễn phí 100%. Khi mic gần miệng và gain thấp, tỷ lệ giọng trực tiếp áp đảo hoàn toàn tiếng dội phòng.</li>
  <li><strong>Chặn điểm phản xạ đầu tiên sau lưng và trước mặt:</strong> Dán tấm tiêu âm sợi PET ép (loại không rụng bụi thủy tinh, an toàn cho phòng ngủ) lên mảng tường ngay sau lưng ghế ngồi và mảng tường đối diện.</li>
  <li><strong>Che bề mặt kính bằng rèm vải dày:</strong> Kéo rèm vải khi thu âm hoặc livestream giúp triệt tiêu dải âm cao chói gắt.</li>
  <li><strong>Đặt thảm dưới ghế hoặc lót bàn cỡ lớn (Deskmat):</strong> Giảm tiếng dội giữa mặt bàn cứng và trần nhà.</li>
</ol>
`,
  },
  {
    slug: "thiet-lap-obs-youtube-live-nvenc-av1-1080p60-1440p60",
    section: "wiki",
    category: "OBS & Livestream",
    title: "Thông số OBS Studio chuẩn cho YouTube Live 1080p60 & 1440p60 (NVENC AV1 / H.264)",
    summary:
      "Bảng thiết lập Output OBS giúp hình ảnh đá bóng và game chuyển động nhanh không bị vỡ khối (pixelation) trên YouTube.",
    featured: false,
    tags: ["OBS Studio", "YouTube Live", "Bitrate", "AV1", "NVENC"],
    meta: {
      symptoms: "Stream lên YouTube bị mờ nhòe mặt cỏ khi chuyển động nhanh hoặc bị giật/rớt khung hình.",
      fixMinutes: "5 phút",
    },
    content_html: `
<h2>Vì sao Live 1080p ở Việt Nam hay bị YouTube nén mờ?</h2>
<p>Khi bạn phát trực tiếp ở độ phân giải 1080p với bitrate thấp (3.000–4.500 kbps), thuật toán nén của YouTube sẽ làm bệt chi tiết mặt cỏ sân bóng hoặc tán lá game FPS. Để khắc phục, hãy dùng <strong>1440p60</strong> (để YouTube kích hoạt bộ giải mã VP9 chất lượng cao hơn) hoặc dùng chuẩn <strong>NVENC AV1</strong> nếu dùng card RTX 40/50.</p>

<h2>Thông số chuẩn trong OBS Studio (Output → Advanced)</h2>
<table>
  <thead>
    <tr>
      <th>Thông số</th>
      <th>1080p @ 60fps (NVENC AV1)</th>
      <th>1440p @ 60fps (NVENC AV1)</th>
      <th>1080p @ 60fps (H.264 cũ)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Rate Control</strong></td>
      <td>CBR</td>
      <td>CBR</td>
      <td>CBR</td>
    </tr>
    <tr>
      <td><strong>Bitrate</strong></td>
      <td>9.000 – 10.000 kbps</td>
      <td>18.000 – 20.000 kbps</td>
      <td>10.000 – 12.000 kbps</td>
    </tr>
    <tr>
      <td><strong>Keyframe Interval</strong></td>
      <td>2 giây</td>
      <td>2 giây</td>
      <td>2 giây</td>
    </tr>
    <tr>
      <td><strong>Preset / Tuning</strong></td>
      <td>P5 · High Quality</td>
      <td>P5 · High Quality</td>
      <td>P5 · High Quality</td>
    </tr>
    <tr>
      <td><strong>Audio Bitrate</strong></td>
      <td>320 kbps</td>
      <td>320 kbps</td>
      <td>320 kbps</td>
    </tr>
  </tbody>
</table>

<p>Bạn có thể tính tự động thông số theo đúng tốc độ mạng Upload nhà mình tại công cụ <a href="/tools/stream-calc">Tính thông số Livestream OBS</a>.</p>
`,
  },
  {
    slug: "bao-mat-ket-noi-pc-nha-voi-vps-bang-tailscale",
    section: "wiki",
    category: "VPS & Mạng",
    title: "Kết nối an toàn giữa PC ở nhà và Cloud VPS bằng Tailscale trong 5 phút",
    summary:
      "Cách tạo mạng LAN ảo mã hóa WireGuard để SSH, truyền file và gọi API nội bộ giữa máy tính cá nhân và VPS mà không cần mở port công khai.",
    featured: false,
    tags: ["Tailscale", "VPS", "Bảo mật", "WireGuard"],
    meta: {
      symptoms: "Lo ngại bị dò quét SSH (brute-force) hoặc phải mở cổng dịch vụ nội bộ ra mạng Internet công cộng.",
      fixMinutes: "5 phút",
    },
    content_html: `
<h2>Lợi ích khi dùng Tailscale</h2>
<p>Thay vì mở port Redis, Database, hay dịch vụ nội bộ ra địa chỉ IP công cộng cho cả thế giới quét, Tailscale cấp cho mỗi máy của bạn một địa chỉ IP nội bộ dạng <code>100.x.y.z</code> chạy qua đường hầm mã hóa đầu-cuối.</p>

<h2>3 bước cài đặt nhanh</h2>
<ol>
  <li><strong>Trên VPS Ubuntu:</strong> Chạy lệnh cài chính thức từ Tailscale:
    <pre><code>curl -fsSL https://tailscale.com/install.sh | sh
sudo tailscale up</code></pre>
    Mở đường link hiện ra trên trình duyệt để đăng nhập và xác nhận máy chủ vào mạng của bạn.
  </li>
  <li><strong>Trên PC Windows / Mac ở nhà:</strong> Cài ứng dụng Tailscale và đăng nhập cùng tài khoản đó.</li>
  <li><strong>Kiểm tra kết nối:</strong> Từ máy ở nhà, gõ <code>ssh root@&lt;IP-Tailscale-VPS&gt;</code> hoặc trỏ các dịch vụ nội bộ về đúng IP <code>100.x.y.z</code>. Sau khi kết nối ổn định, bạn có thể đóng các port quản trị công cộng trên tường lửa UFW.</li>
</ol>
`,
  },
  // === 8 BÀI MỞ RỘNG ĐỦ BỘ 20 CHỦ ĐỀ CỐT LÕI ===
  {
    slug: "chon-dien-thoai-quay-dung-creator-iphone-vs-android-flagship",
    section: "lab",
    category: "Điện thoại",
    title: "Chọn điện thoại quay dựng cho Creator: Góc nhìn thực tế giữa hệ iPhone Pro và Flagship Android",
    summary:
      "So sánh độ ổn định khung hình quay 4K60, màu da khi quay trong phòng ánh đèn LED, tốc độ chép file USB-C và khả năng kết nối mic rời.",
    featured: false,
    tags: ["iPhone Pro", "Android Flagship", "Quay dựng", "Creator", "USB-C"],
    meta: {
      productName: "iPhone Pro Series vs Flagship Android (Quay dựng Creator)",
      priceRange: "22.000.000₫ – 34.000.000₫",
      scoreOverall: 8.9,
      scores: [
        { label: "Độ ổn định quay 4K60 liên tục", score: 9.4 },
        { label: "Chuyển ống kính mượt không giật", score: 9.3 },
        { label: "Thu âm & nhận mic USB-C rời", score: 8.9 },
        { label: "Tốc độ chép file ra PC Windows", score: 8.4 },
        { label: "Tùy chỉnh thủ công (Pro Video)", score: 8.8 },
      ],
      goodFor:
        "Người làm video Shorts, TikTok, vlog công nghệ muốn bấm quay là dùng được ngay, ít phải chỉnh màu hậu kỳ và cần chống rung ổn định.",
      skipIf:
        "Bạn chỉ quay cố định trong nhà và cần màn hình xoay lật tự ngắm góc mặt — lúc này máy ảnh mirrorless APS-C kết hợp capture card sẽ cho chất lượng sạch hơn.",
      specs: [
        { label: "Điểm mạnh iPhone dòng Pro", value: "Quay Apple Log / ProRes ra SSD ngoài, chuyển 3 ống kính mượt nhất, tối ưu ứng dụng TikTok/CapCut/Reels" },
        { label: "Điểm mạnh Android Flagship", value: "Cắm dây chép file thẳng vào PC Windows như ổ USB (MTP), quay 8K/Tele xa tốt, đa nhiệm chia đôi màn hình đọc kịch bản" },
        { label: "Cổng truyền dữ liệu khuyến nghị", value: "Bắt buộc chọn máy có cổng USB 3 (5Gbps–10Gbps) để chép file 4K nặng không bị chờ lâu" },
      ],
      durabilityLogs: [
        { milestone: "Quay thực tế 45 phút liên tục", note: "Cả hai hệ máy đều ấm lên rõ rệt khi quay 4K60 dưới đèn studio; nên gắn quạt sò lạnh hoặc bật điều hòa để tránh giảm độ sáng màn hình." },
        { milestone: "Quy trình hậu kỳ trên Windows", note: "Android kéo thả thẳng thư mục DCIM nhanh hơn; với iPhone nên bật chế độ ghi trực tiếp ra SSD ngoài hoặc dùng cáp USB 3 tốc độ 10Gbps." },
      ],
      dealUrl: "https://binhbecay.com/san-deal",
      shopUrl: "https://hndshop.vn",
    },
    content_html: `
<h2>Creator cần gì ở một chiếc điện thoại quay video hàng ngày?</h2>
<p>Khi quay review thiết bị trên bàn làm việc hoặc quay vlog ngoài trời, thông số megapixel của ảnh tĩnh gần như không quan trọng bằng 3 yếu tố: <strong>độ ổn định khung hình (không rớt fps từ 60 xuống 45 khi máy nóng)</strong>, <strong>khả năng nhận micro thu âm USB-C ổn định</strong> và <strong>tốc độ chép file sang máy dựng</strong>.</p>

<h2>So sánh thực tế trong quy trình sản xuất nội dung</h2>
<table>
  <thead>
    <tr>
      <th>Tiêu chí sản xuất</th>
      <th>Hệ iPhone dòng Pro</th>
      <th>Flagship Android (Samsung Ultra / Xiaomi / Vivo)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Chuyển tiêu cự khi đang quay</strong></td>
      <td>Rất mượt, ít bị nhảy màu và lộ sáng</td>
      <td>Tốt trên thế hệ mới nhưng đôi lúc vẫn lệch cân bằng trắng nhẹ</td>
    </tr>
    <tr>
      <td><strong>Cắm mic không dây USB-C</strong></td>
      <td>Nhận chuẩn ngay trong app Camera gốc và Blackmagic Camera</td>
      <td>Một số máy cần bật OTG hoặc chọn nguồn mic ngoài trong chế độ Pro Video</td>
    </tr>
    <tr>
      <td><strong>Chép file sang PC Windows</strong></td>
      <td>Cần cáp USB 3 chuẩn (dòng Pro) hoặc chép qua SSD ngoài</td>
      <td>Cắm dây nhận thẳng thư mục, kéo thả cực nhanh</td>
    </tr>
    <tr>
      <td><strong>Quay màn hình / Live game</strong></td>
      <td>Xuất hình sạch qua cáp USB-C sang HDMI vào Elgato 4K S</td>
      <td>Hỗ trợ tốt nhưng cần chọn máy hỗ trợ DisplayPort Alt Mode</td>
    </tr>
  </tbody>
</table>

<h2>Chốt lựa chọn nhanh</h2>
<p>Nếu ưu tiên quay nhanh, đăng ngay lên Reels/Shorts/TikTok và cần xuất HDMI quay game ổn định: chọn <strong>iPhone dòng Pro</strong> (ưu tiên dung lượng từ 256GB). Nếu bạn làm việc 100% trên PC Windows, thường xuyên chép hàng chục GB video mỗi ngày và thích chỉnh ISO/Tốc độ màn trập thủ công ngay trong app gốc: <strong>Flagship Android cổng USB 3.2</strong> sẽ tiết kiệm rất nhiều thao tác trung gian.</p>
`,
  },
  {
    slug: "bang-xep-hang-gear-ben-nhat-phong-may-hnd-gaming-center",
    section: "lab",
    category: "Màn hình & Khác",
    title: "Kiểm chứng độ bền Gear sau 6–12 tháng vận hành thực tế tại phòng máy HND Gaming Center",
    summary:
      "Tổng hợp dữ liệu hỏng vặt thực tế (double-click chuột, liệt phím, gãy gọng tai nghe, bong pad) dưới cường độ sử dụng 12–16 tiếng/ngày tại phòng máy.",
    featured: true,
    tags: ["HND Gaming Center", "Độ bền Gear", "Chuột Gaming", "Bàn phím cơ", "Tai nghe"],
    meta: {
      productName: "Báo cáo độ bền Chuột / Phím / Tai nghe phòng máy (Cường độ cao)",
      priceRange: "Phân khúc 500.000₫ – 2.500.000₫",
      scoreOverall: 9.2,
      scores: [
        { label: "Switch quang học chống double-click", score: 9.6 },
        { label: "Phím Hot-swap dễ thay thế", score: 9.4 },
        { label: "Tai nghe khung thép / đệm vải", score: 8.9 },
        { label: "Dây bọc dù chịu xoắn", score: 8.7 },
      ],
      goodFor:
        "Game thủ cày nhiều giờ mỗi ngày và chủ phòng máy cần thiết bị bền bỉ, ít bảo hành, dễ thay linh kiện lẻ khi hao mòn.",
      skipIf:
        "Bạn thích các mẫu tai nghe giả da mỏng hoặc chuột dùng switch cơ giá rẻ không hỗ trợ thay nóng — rất dễ bong tróc và dính lỗi double-click chỉ sau 4–6 tháng.",
      specs: [
        { label: "Môi trường kiểm chứng", value: "Phòng máy HND Gaming Center · Tải trung bình 12–16 giờ/ngày" },
        { label: "Lỗi chuột phổ biến nhất", value: "Double-click nút trái & loạn con lăn (encoder bụi) trên dòng dùng switch cơ giá rẻ" },
        { label: "Giải pháp tối ưu chuột", value: "Ưu tiên chuột dùng Optical Switch (quang học) và encoder chống bụi" },
        { label: "Giải pháp tối ưu bàn phím", value: "Bàn phím cơ có mạch Hot-swap 5-pin, keycap PBT Double-shot không bóng chữ" },
      ],
      durabilityLogs: [
        { milestone: "Tháng 1 – Tháng 3", note: "Tất cả thiết bị chạy ổn định; bắt đầu thấy khác biệt ở độ bóng phím ABS so với keycap PBT." },
        { milestone: "Tháng 6", note: "Tỷ lệ lỗi double-click ở nhóm chuột switch cơ phổ thông bắt đầu tăng rõ rệt, trong khi nhóm Optical Switch gần như bằng 0." },
        { milestone: "Tháng 12", note: "Tai nghe gọng thép và đệm vải/da protein dày giữ phom tốt nhất; bàn phím hot-swap chỉ mất 1 phút thay switch lẻ khi kẹt nút." },
      ],
      dealUrl: "https://binhbecay.com/san-deal",
      shopUrl: "https://hndshop.vn",
    },
    content_html: `
<h2>Vì sao dữ liệu từ phòng máy lại giá trị hơn bài đập hộp 3 ngày?</h2>
<p>Một chiếc chuột hay tai nghe mới bóc hộp hầu như mẫu nào cũng cho cảm giác bấm ngon và đẹp mắt. Chỉ khi đưa vào môi trường vận hành liên tục <strong>12–16 tiếng mỗi ngày</strong> với hàng trăm kiểu cầm nắm khác nhau tại <strong>HND Gaming Center</strong>, những điểm yếu về kết cấu nhựa, switch giá rẻ hay keo dán đệm tai mới lộ rõ.</p>

<h2>4 quy tắc chọn Gear bền bỉ rút ra từ thực tế bảo trì</h2>
<ol>
  <li><strong>Chuột Gaming — Bắt buộc ưu tiên Switch Quang học (Optical) hoặc có Hot-swap:</strong> Nguyên nhân số 1 khiến game thủ phải vứt chuột là lỗi nhấp đúp (double-click) do oxy hóa lá đồng trong switch cơ học. Switch quang học dùng tia sáng cắt tín hiệu nên triệt tiêu gần như hoàn toàn căn bệnh này.</li>
  <li><strong>Bàn phím cơ — Chọn mạch Hot-swap và Keycap PBT:</strong> Khi một nút hay dùng như <code>W, A, S, D</code> hoặc <code>Space</code> bị chập chờn do bụi/nước ngọt, mạch hot-swap cho phép rút switch cũ và cắm switch mới trong 30 giây không cần mỏ hàn.</li>
  <li><strong>Tai nghe — Tránh hoàn toàn khớp xoay bằng nhựa mỏng:</strong> Điểm gãy nhiều nhất ở tai nghe gaming là khớp nối giữa củ tai và gọng chụp đầu. Hãy chọn dòng khung hợp kim/thép nguyên thanh chạy dọc lên đầu và đệm tai có thể tháo rời thay mới.</li>
  <li><strong>Tay cầm — Chọn cảm biến Hall Effect hoặc TMR:</strong> Với những máy chuyên đá FC Online, cần chiết áp truyền thống chỉ chịu được vài tháng quay liên tục trước khi rơ tâm. Đầu tư cần TMR/Hall Effect ngay từ đầu rẻ hơn rất nhiều so với mua đi mua lại.</li>
</ol>
`,
  },
  {
    slug: "quy-trinh-ai-tao-anh-video-nhac-va-long-tieng-viet-creator",
    section: "ai",
    category: "AI Media",
    title: "Quy trình kết hợp AI tạo ảnh, video minh họa, nhạc nền và lồng tiếng Việt cho kênh YouTube/TikTok",
    summary:
      "Cách ghép nối các công cụ tạo hình ảnh, chuyển động B-roll, nhạc nền sạch bản quyền và giọng đọc TTS tiếng Việt tự nhiên để sản xuất 1 clip chỉ trong 45 phút.",
    featured: false,
    tags: ["AI Media", "TTS Tiếng Việt", "Shorts", "Nhạc nền", "B-roll"],
    meta: {
      difficulty: "Cơ bản",
      toolsUsed: ["Kịch bản Markdown", "AI Tạo Ảnh", "TTS Tiếng Việt", "CapCut PC"],
      downloadFilename: "checklist-san-xuat-ai-media.md",
      downloadContent: `# Checklist 5 bước sản xuất clip ngắn bằng AI Media (45 phút)

1. Kịch bản (10 phút):
   - Hook 3 giây đầu nêu thẳng kết quả hoặc lỗi thực tế.
   - Tổng độ dài lời thoại: 110 - 150 từ tiếng Việt (~45-55 giây).

2. Lồng tiếng Việt (5 phút):
   - Chia câu ngắn dưới 18 từ, thêm dấu phẩy đúng nhịp thở.
   - Xuất WAV 48kHz, chuẩn hóa âm lượng khoảng -14 LUFS.

3. B-roll & Hình minh họa (15 phút):
   - Mỗi 3-4 giây đổi 1 góc ảnh/video để giữ nhịp xem.
   - Giữ đồng nhất tỷ lệ 9:16 (1080x1920) hoặc 16:9 (1920x1080).

4. Nhạc nền sạch bản quyền (5 phút):
   - Hạ âm lượng nhạc nền từ -18dB đến -22dB so với giọng nói.

5. Kiểm tra vùng an toàn (10 phút):
   - Mở https://binhbe.tech/tools/creator-kit để kiểm tra phụ đề không bị che nút.
`,
    },
    content_html: `
<h2>Đừng dùng AI để làm thay toàn bộ — hãy dùng AI lấp đầy khoảng trống B-roll</h2>
<p>Nhiều kênh YouTube/TikTok bị mất tương tác vì lạm dụng 100% giọng đọc đều đều vô hồn và hình ảnh giả tạo. Cách làm bền vững nhất cho creator là giữ <strong>ý tưởng và nhận định thật của chính bạn</strong>, sau đó dùng các công cụ AI để giải quyết những khâu tốn thời gian nhất: dựng hình minh họa khó quay, tạo nhạc nền không dính gậy bản quyền và hỗ trợ đọc nháp giọng Việt.</p>

<h2>Quy trình 4 chặng gọn nhẹ</h2>
<ol>
  <li><strong>Viết lời thoại chuẩn văn nói tiếng Việt:</strong> Tránh dịch thẳng câu trúc tiếng Anh. Ngắt câu ngắn 10–18 chữ để khi đưa vào công cụ đọc tiếng Việt (TTS) nhịp nhấn tự nhiên, không bị hụt hơi.</li>
  <li><strong>Tạo bộ hình minh họa thống nhất phong cách:</strong> Khóa cố định 1 mô tả ánh sáng, bảng màu và góc máy trong câu lệnh để tất cả các cảnh B-roll trông như quay trong cùng một studio.</li>
  <li><strong>Chèn nhạc nền không lời đúng tiết tấu:</strong> Giữ mức âm lượng nhạc nền ở khoảng <code>-20 dB</code> để không lấn tiếng nói khi người xem mở loa điện thoại.</li>
  <li><strong>Kiểm tra khung an toàn 9:16 trước khi xuất:</strong> Luôn kiểm tra vị trí phụ đề bằng <a href="/tools/creator-kit">Khung an toàn 9:16</a> để chữ không bị đè bởi tên kênh hay nút tương tác.</li>
</ol>
`,
  },
  {
    slug: "toi-uu-chi-phi-dung-ai-cho-creator-va-chu-shop-nho",
    section: "ai",
    category: "VPS & Agent",
    title: "Tối ưu chi phí dùng AI cho Creator & Chủ shop nhỏ: Phân tầng mô hình miễn phí và trả phí",
    summary:
      "Kinh nghiệm phân bổ tác vụ (tóm tắt, phân loại, OCR, viết nháp) giữa các model giá rẻ/miễn phí và model cao cấp để giảm 70–85% hóa đơn API hàng tháng.",
    featured: false,
    tags: ["Tối ưu chi phí", "API AI", "Router", "Prompt Caching"],
    meta: {
      difficulty: "Trung bình",
      toolsUsed: ["LLM Router", "Prompt Caching", "Context Compression"],
      downloadFilename: "bang-phan-tang-model-ai.md",
      downloadContent: `# Ma trận phân tầng tác vụ AI tiết kiệm chi phí

| Nhóm tác vụ | Tầng Model khuyến nghị | Lưu ý tiết kiệm token |
|---|---|---|
| Phân loại, gắn tag, trích xuất JSON đơn giản | Model Flash / Lite (miễn phí hoặc siêu rẻ) | Tắt reasoning dài, giới hạn max_tokens |
| OCR khung hình / Quét ảnh hàng loạt | Model Vision tốc độ cao (Lite/Flash) | Resize ảnh xuống cạnh dài 1024px-1280px trước khi gửi |
| Tóm tắt transcript video dài | Nén lịch sử hội thoại khi vượt 50k-64k token | Tách từng đoạn 10-15 phút thay vì nhồi cả file 2 tiếng |
| Viết bài kỹ thuật sâu / Lập trình kiến trúc | Model Pro / Reasoning cao cấp | Chỉ gọi ở bước chốt dàn ý và kiểm tra lỗi cuối |
`,
    },
    content_html: `
<h2>Sai lầm phổ biến nhất khiến hóa đơn API AI tăng vọt</h2>
<p>Nhiều bạn khi bắt đầu tự động hóa bằng n8n hay bot trợ lý trên VPS thường gắn duy nhất một mô hình đắt tiền nhất cho mọi bước: từ việc đọc tin nhắn, kiểm tra định dạng ngày tháng cho tới tóm tắt bản ghi video dài 2 tiếng. Kết quả là 80% số tiền bị đốt vào những việc lặt vặt mà mô hình nhẹ hoàn toàn làm tốt.</p>

<h2>3 kỹ thuật cắt giảm 70–85% chi phí vận hành thực tế</h2>
<ul>
  <li><strong>Phân tầng tác vụ qua Router trung gian:</strong> Tách riêng luồng <em>tác vụ nền (worker/phân loại/OCR)</em> chạy bằng model tốc độ cao chi phí thấp, chỉ dùng model mạnh khi cần tư duy logic phức tạp hoặc duyệt nội dung cuối.</li>
  <li><strong>Nén ngữ cảnh (Context Compression) ở ngưỡng 50.000–64.000 token:</strong> Với bot chat dài ngày trên Telegram, nếu để lịch sử phình lên 150.000–200.000 token mỗi lượt gửi sẽ vừa tốn tiền vừa dính giới hạn tốc độ (429). Hãy cấu hình tự động tóm tắt hội thoại cũ khi chạm ngưỡng.</li>
  <li><strong>Tận dụng Prompt Caching:</strong> Giữ phần hướng dẫn hệ thống (System Prompt) cố định ở đầu chuỗi và chỉ thay đổi dữ liệu động ở cuối để nhà cung cấp áp dụng giá cache rẻ hơn gấp nhiều lần.</li>
</ul>
`,
  },
  {
    slug: "checklist-xay-dung-he-thong-san-deal-va-dieu-huong-da-kenh",
    section: "ai",
    category: "Công cụ nội bộ",
    title: "Checklist xây dựng hệ thống săn deal tự động & điều hướng lưu lượng đa kênh bền vững",
    summary:
      "Kiến trúc tách vai rõ ràng giữa kênh video (YouTube/TikTok), trạm chuyển đổi deal (binhbecay.com/san-deal) và trang công cụ/kiểm chứng (binhbe.tech).",
    featured: false,
    tags: ["Affiliate", "Cross-Traffic", "Hệ sinh thái", "Tự động hóa"],
    meta: {
      difficulty: "Cơ bản",
      toolsUsed: ["Next.js", "Shopee Open API", "Umami Analytics", "Discord Bot"],
      downloadFilename: "checklist-dieu-huong-he-sinh-thai.md",
      downloadContent: `# Checklist vận hành phễu đa kênh 4 điểm chạm

- [ ] YouTube / Shorts: Gắn link trực tiếp tới đúng công cụ hoặc bài đánh giá cụ thể (tránh chỉ đặt link trang chủ).
- [ ] binhbe.tech (Tools / Lab / Wiki): Cung cấp giải pháp dùng ngay miễn phí -> gắn nút minh bạch sang trang săn mã và cửa hàng chính hãng.
- [ ] binhbecay.com/san-deal: Tự động tách link sản phẩm sang cổng áp mã Shopee nhanh trên điện thoại.
- [ ] hndshop.vn: Tiếp nhận khách có nhu cầu tư vấn lắp PC và mua bảo hành trực tiếp.
- [ ] Đo lường định kỳ: Theo dõi lượt dùng tool và tỷ lệ nhấp chuyển tiếp bằng Umami + Google Search Console.
`,
    },
    content_html: `
<h2>Tại sao không nên dồn tất cả tính năng vào một trang web duy nhất?</h2>
<p>Khi người dùng tìm cách sửa lỗi tay cầm hoặc tính thông số OBS, họ cần một trang kỹ thuật gọn gàng, tải nhanh, không rối mắt bởi các khung khuyến mãi dày đặc. Ngược lại, khi họ đã chốt xong mẫu tay cầm muốn mua, họ cần một trạm lấy mã giảm giá thật nhanh trên điện thoại.</p>

<h2>Nguyên tắc nối phễu tự nhiên không gây khó chịu</h2>
<ol>
  <li><strong>Giải quyết trọn vẹn nỗi đau trước:</strong> Không khóa công cụ, không bắt đăng nhập mới cho đo tay cầm hay đọc hướng dẫn sửa lỗi.</li>
  <li><strong>Gắn gợi ý đúng ngữ cảnh:</strong> Chỉ hiển thị gợi ý tay cầm chống trôi khi người dùng kiểm tra thấy tay cũ bị lệch tâm, hoặc ở phần kết luận bài đánh giá Tech Lab.</li>
  <li><strong>Tách bạch 2 lựa chọn mua hàng:</strong> Luôn đặt song song nút <em>Săn mã giảm giá online</em> (về <a href="https://binhbecay.com/san-deal" target="_blank" rel="noopener noreferrer">binhbecay.com/san-deal</a>) và <em>Mua bảo hành trực tiếp</em> (về <a href="https://hndshop.vn" target="_blank" rel="noopener noreferrer">hndshop.vn</a>) để người mua tự chọn phương án có lợi nhất cho họ.</li>
</ol>
`,
  },
  {
    slug: "khac-phuc-giat-drop-fps-khi-vua-da-fc-online-vua-bat-obs",
    section: "wiki",
    category: "OBS & Livestream",
    title: "Khắc phục triệt để lỗi giật, tụt FPS khi vừa đá FC Online vừa bật OBS Livestream",
    summary:
      "6 bước xử lý chuẩn từ tài liệu OBS Studio: tắt HAGS, chạy OBS quyền Administrator, khóa khung hình giữ dư 10–15% GPU và tránh Display Capture.",
    featured: true,
    tags: ["FC Online", "Drop FPS", "OBS Studio", "HAGS", "Windows"],
    meta: {
      symptoms: "Bình thường đá FC Online rất mượt, nhưng hễ bật OBS lên là khung hình bị khựng nhẹ (micro-stutter) hoặc OBS báo Skipped Frames / Rendering Lag.",
      fixMinutes: "5 phút",
    },
    content_html: `
<h2>Nguyên nhân gốc rễ khiến OBS làm khựng game</h2>
<p>Khi game chạy không giới hạn FPS, card đồ họa (GPU) thường bị đẩy lên mức tải 98–100%. Lúc này OBS không còn khoảng trống GPU để dựng khung hình cảnh live (scene compositing), dẫn tới hiện tượng rớt khung hình dù CPU vẫn còn rất rảnh.</p>

<h2>6 bước khắc phục chuẩn xác trong 5 phút</h2>
<ol>
  <li><strong>Tắt Hardware-Accelerated GPU Scheduling (HAGS) trên Windows:</strong> Mở <em>Settings → System → Display → Graphics → Change default graphics settings</em> → chuyển <strong>Hardware-accelerated GPU scheduling</strong> sang <strong>Off</strong>, sau đó khởi động lại máy. Đây là nguyên nhân số 1 gây xung đột với OBS trên Windows 10/11.</li>
  <li><strong>Bật Windows Game Mode:</strong> Vào <em>Settings → Gaming → Game Mode</em> và bật <strong>On</strong> để Windows giữ ổn định tài nguyên nền.</li>
  <li><strong>Luôn chạy OBS với quyền Administrator:</strong> Nhấp chuột phải vào biểu tượng OBS → <em>Properties → Compatibility</em> → tích chọn <strong>Run this program as an administrator</strong>. Việc này giúp Windows cấp độ ưu tiên GPU cho OBS không bị game chiếm sạch.</li>
  <li><strong>Giới hạn FPS trong game:</strong> Khóa FPS FC Online ở đúng tần số quét màn hình (ví dụ 60, 120 hoặc 144 FPS) để chừa tối thiểu 10–15% công suất GPU cho OBS.</li>
  <li><strong>Dùng Game Capture thay vì Display Capture:</strong> Không dùng chung Display Capture với Game Capture trong cùng một Scene vì Windows phải nhân đôi khung hình desktop gây trễ hình.</li>
  <li><strong>Chọn đúng bộ mã hóa phần cứng:</strong> Dùng <code>NVIDIA NVENC</code> (hoặc <code>Intel QuickSync</code> / <code>AMD AMF</code>) thay vì <code>x264</code> để không đè nặng lên CPU; đồng thời có thể nhấp chuột phải vào màn hình xem trước OBS chọn tắt <em>Enable Preview</em> khi đang thi đấu.</li>
</ol>
`,
  },
  {
    slug: "di-day-am-thanh-chong-nhieu-ground-loop-cho-soundcard-roi",
    section: "wiki",
    category: "Âm thanh & Phòng thu",
    title: "Hướng dẫn đi dây âm thanh triệt tiêu tiếng rè, nhiễu nền (Ground Loop / USB Whine) cho Soundcard rời",
    summary:
      "Cách khoanh vùng nguyên nhân tiếng ù 50Hz hoặc tiếng rít theo nhịp GPU khi cắm soundcard vào PC, dùng cáp cân bằng TRS/XLR và bộ cách ly USB.",
    featured: false,
    tags: ["Ground Loop", "Nhiễu âm thanh", "Soundcard", "USB Isolator", "XLR"],
    meta: {
      symptoms: "Tai nghe hoặc loa kiểm âm phát ra tiếng ù đều (50Hz) hoặc tiếng rít rè rè thay đổi âm sắc mỗi khi di chuột hay mở game nặng.",
      fixMinutes: "10 phút kiểm tra",
    },
    content_html: `
<h2>Bước 1: Khoanh vùng nguồn nhiễu trong 60 giây</h2>
<ul>
  <li><strong>Thử rút dây USB khỏi PC:</strong> Nếu soundcard có pin (như Maonocaster E2 Gen 2) hoặc nguồn rời, hãy rút dây USB nối PC ra rồi nghe thử bằng tai nghe. Nếu tiếng rít biến mất hoàn toàn, thủ phạm là <strong>nhiễu vòng lặp tiếp địa từ nguồn PC/VGA truyền qua cổng USB</strong>.</li>
  <li><strong>Kiểm tra dây nối ra loa:</strong> Nếu cắm tai nghe sạch nhưng bật loa kiểm âm lại ù, nhiễu nằm ở đoạn dây tín hiệu giữa soundcard và loa (hoặc do PC và loa cắm ở 2 ổ điện tường khác nhau).</li>
</ul>

<h2>Bước 2: 4 cách xử lý dứt điểm theo thứ tự từ miễn phí tới phần cứng</h2>
<ol>
  <li><strong>Gom toàn bộ thiết bị vào chung 1 ổ cắm chia điện duy nhất (Star Ground):</strong> Cắm thùng PC, màn hình, soundcard và loa kiểm âm vào chung một ổ điện chịu tải tốt, tránh cắm nối tiếp nhiều ổ chia dây chồng chéo. Tuyệt đối không dùng đầu chuyển bẻ chân nối đất 3 chấu sang 2 chấu vì mất an toàn điện.</li>
  <li><strong>Chuyển sang dây Balanced (XLR hoặc 6.3mm TRS 2 vạch đen):</strong> Thay thế hoàn toàn dây 3.5mm hoặc dây RCA / TS 1 vạch đen không cân bằng ở đường nối từ soundcard ra loa kiểm âm. Dây cân bằng tự triệt tiêu nhiễu điện từ đi dọc theo dây.</li>
  <li><strong>Lắp USB Isolator (khi bị tiếng rít theo GPU qua cổng USB):</strong> Nếu tiếng rít thay đổi khi bạn vào game, gắn một cục cách ly USB 2.0 High-Speed (như Topping HS02 hoặc iFi iDefender+) sẽ cắt đứt đường mass nhiễu từ bo mạch chủ máy tính sang soundcard.</li>
  <li><strong>Dùng cục lọc nhiễu đường Line (Audio Ground Loop Isolator):</strong> Nếu vẫn còn ù khi nối giữa 2 máy tính (Dual PC stream) hoặc từ soundcard ra loa, chèn một bộ biến áp cách ly thụ động (như Behringer HD400 cho cổng 6.3mm TRS) vào giữa đường dây.</li>
</ol>
`,
  },
  {
    slug: "kiem-tra-suc-khoe-ssd-va-toi-uu-bo-nho-dung-phim",
    section: "wiki",
    category: "Windows & SSD",
    title: "Cách kiểm tra sức khỏe ổ cứng SSD (SMART / TBW) và tối ưu dung lượng khi dựng video",
    summary:
      "Hướng dẫn đọc chỉ số phần trăm tuổi thọ, nhiệt độ hoạt động của ổ NVMe, giữ ngưỡng trống 15–20% để không bị tụt tốc độ ghi và dọn cache CapCut an toàn.",
    featured: false,
    tags: ["SSD NVMe", "CrystalDiskInfo", "TBW", "CapCut Cache", "Windows"],
    meta: {
      symptoms: "Ổ SSD đầy đỏ, tốc độ chép video đột ngột tụt xuống dưới 100 MB/s hoặc CapCut dựng bị giật khung hình.",
      fixMinutes: "5 phút",
    },
    content_html: `
<h2>Vì sao SSD bị đầy lại làm máy chậm đi rõ rệt?</h2>
<p>Ổ cứng SSD hiện đại sử dụng vùng dung lượng trống còn lại làm bộ nhớ đệm giả lập tốc độ cao (Dynamic SLC Cache). Khi bạn dùng đầy trên 85–90% dung lượng ổ, vùng đệm này bị thu hẹp tối đa khiến tốc độ ghi rơi tự do và làm tăng hệ số khuếch đại ghi (Write Amplification), khiến chip nhớ mau mòn hơn.</p>

<h2>4 thao tác kiểm tra &amp; bảo dưỡng SSD định kỳ</h2>
<ol>
  <li><strong>Đọc thông số SMART bằng CrystalDiskInfo:</strong> Chú ý 3 con số quan trọng nhất:
    <ul>
      <li><strong>Health Status (%):</strong> Cho biết mức hao mòn còn lại theo chỉ số TBW của hãng.</li>
      <li><strong>Total Host Writes (GB/TB):</strong> Tổng dữ liệu bạn đã ghi lên ổ so với hạn mức TBW (ví dụ Kingston KC3000 2TB chịu tới 1.600 TBW).</li>
      <li><strong>Temperature (°C):</strong> Nên giữ dưới 65°C khi tải nặng; nếu thường xuyên vượt 70–75°C cần lắp thêm tản nhiệt nhôm cho khe M.2.</li>
    </ul>
  </li>
  <li><strong>Luôn giữ trống tối thiểu 15–20% dung lượng mỗi phân vùng SSD:</strong> Ví dụ ổ 1TB (931GB thực tế) nên chừa trống ít nhất 150GB để ổ duy trì tốc độ ghi cao nhất khi quay OBS hoặc xuất video.</li>
  <li><strong>Dọn thư mục Cache CapCut &amp; Premiere định kỳ:</strong> Trong CapCut PC, vào <em>Cài đặt (Settings) → Hiệu suất (Performance)</em> → bật tự động xóa bộ nhớ đệm sau 14–30 ngày và trỏ thư mục Cache sang ổ SSD phụ có DRAM thay vì ổ C cài Windows.</li>
  <li><strong>Không chống phân mảnh (Defrag) SSD:</strong> Windows tự chạy lệnh <code>TRIM</code> định kỳ cho SSD; tuyệt đối không dùng phần mềm ngoài chạy Defrag truyền thống vì chỉ làm mòn chip nhớ vô ích.</li>
</ol>
`,
  },
];

export const SEED_SETUP_ITEMS = [
  {
    zone: "PC Chính & Hiển thị",
    name: "Hệ thống PC Gaming & Stream chính",
    role_desc: "Đá FC Online, dựng video và chạy tác vụ AI cục bộ",
    specs_summary: "CPU đa nhân hiệu năng cao · VGA NVIDIA RTX hỗ trợ NVENC AV1 · RAM DDR5 · 2 × SSD NVMe PCIe 4.0 (Hệ thống + Cache dựng phim)",
    price_label: "Phân khúc 35tr+",
    deal_url: "https://binhbecay.com/san-deal",
    shop_url: "https://hndshop.vn",
    note: "Tách riêng 1 ổ NVMe chuyên chứa footage OBS và cache CapCut để không bị khựng timeline.",
    sort_order: 1,
  },
  {
    zone: "Capture & Tay cầm",
    name: "Elgato Game Capture 4K S",
    role_desc: "Thu hình không độ trễ từ thiết bị ngoài / máy phụ",
    specs_summary: "USB 3.0 Type-C · HDMI 2.0 Passthrough 4K60 HDR10 / 1440p144 / 1080p240 · VRR",
    price_label: "~4.500.000₫",
    deal_url: "https://binhbecay.com/san-deal",
    shop_url: "https://hndshop.vn",
    note: "Cắm cổng USB 3.2 Gen 1 trên mainboard, chạy live nhiều giờ liên tục không lệch tiếng.",
    sort_order: 2,
  },
  {
    zone: "Capture & Tay cầm",
    name: "GameSir Cyclone 2 & Bộ tay cầm kiểm chứng",
    role_desc: "Tay cầm chính đá FC Online & làm chuẩn đo lab",
    specs_summary: "Cần Mag-Res TMR · Polling Rate 1000Hz (Dây & 2.4GHz) · Micro-switch ABXY",
    price_label: "~1.250.000₫",
    deal_url: "https://binhbecay.com/san-deal",
    shop_url: "https://hndshop.vn",
    note: "Kiểm chứng thực tế không trôi cần sau 6 tháng sử dụng cường độ cao.",
    sort_order: 3,
  },
  {
    zone: "Âm thanh & Tiêu âm",
    name: "Maonocaster E2 Gen 2 + Micro Condenser XLR",
    role_desc: "Thu giọng bình luận, livestream và podcast",
    specs_summary: "Dual XLR +48V · Preamp +60dB · EQ 3 dải · Ducking · Pin 2000mAh",
    price_label: "~2.700.000₫",
    deal_url: "https://binhbecay.com/san-deal",
    shop_url: "https://hndshop.vn",
    note: "Kết hợp tấm tiêu âm sợi PET ép sau màn hình & sau lưng để triệt vang phòng ngủ.",
    sort_order: 4,
  },
  {
    zone: "Hạ tầng VPS & Phần mềm AI",
    name: "Hostinger KVM 8 Cloud VPS + Docker / Coolify + Tailscale",
    role_desc: "Chạy website binhbecay.com, binhbe.tech và hệ thống cắt Shorts tự động",
    specs_summary: "8 vCPU · 32GB RAM · 400GB NVMe · PM2 + Traefik + yt-dlp + FFmpeg",
    price_label: "Hạ tầng Cloud 24/7",
    deal_url: "https://binhbecay.com/san-deal",
    shop_url: "https://hndshop.vn",
    note: "Phân bổ tài nguyên tách biệt giữa web public và media worker.",
    sort_order: 5,
  },
];
