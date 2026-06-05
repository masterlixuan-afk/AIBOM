Create an interactive mobile app prototype for LCSC Mall product detail page.

Product context:
This is an electronics components shopping app. The current product detail page is for a DC-DC power chip:
- Product title: 降压型 3A 4.5V~17V
- Model: TPS563201DDCR
- Brand: TI(德州仪器)
- Package: SOT-23-THIN-6
- Category: DC-DC电源芯片
- Packing: 编带
- Reel quantity: 3000个/圆盘
- Product code: C116592
- Stock: 327135
- On the way: 450000
- MOQ: 5
- Increment: 5
- Unit price: ¥0.4625
- Sections: 数据手册, 规格参数, 查替代料
- Bottom bar: 收藏, 购物车, AI解读, 立即购买, 加入购物车

Design goal:
Redesign the product detail page by upgrading the existing “AI解读” bottom-bar function into a more useful AI shopping assistant. The assistant should support text input, preset questions, voice input, AI answers, and replacement-part recommendations. It should feel native to LCSC Mall and suitable for professional electronics procurement.

Target device:
Mobile app, iPhone-style screen, 390px wide. Keep the interface in Chinese.

Base screen:
Recreate the current LCSC product detail page style:
- Clean white background
- Black and gray technical product information
- Blue link color for brand/category
- Red price highlight
- Light gray dividers
- Bottom fixed action bar
- Professional B2B electronics shopping style
Do not make it look like a lifestyle shopping app.

Default AI assistant state:
Keep the original bottom action bar structure, but make the “AI解读” entry more actionable.
At the bottom area, above or integrated with the bottom action bar, add a compact AI input field.
The default input should include:
- Placeholder: “问AI：替代料、参数、选型都可以”
- A small AI icon or gradient “Ai” mark
- A voice icon on the right
- The input field must not block “立即购买” and “加入购物车”
- The design should feel compact because this is a product detail page with dense technical information

Interaction 1: tap the AI input or AI解读
Show a bottom sheet sliding up from the bottom.
The product detail page remains visible behind it with a subtle overlay.
Bottom sheet title:
“AI解读 TPS563201DDCR”
Subtitle:
“基于当前商品参数、库存、价格和替代料信息回答”

Suggested questions:
Show 4 tappable preset questions:
1. “这个芯片适合 5V 转 3.3V 吗？”
2. “和 TPS563200 有什么区别？”
3. “帮我找有库存的替代料”
4. “购买前需要重点确认哪些参数？”
Each question row should have a small arrow icon on the right.

At the bottom of the sheet:
- Text input placeholder: “输入你的问题…”
- Voice icon button
- Send button appears when text is typed

Interaction 2: typed question and AI answer
Create a state where the user types:
“这个芯片适合 5V 转 3.3V 吗？”
After sending, open an AI answer panel.

AI answer panel layout:
- Header: “AI解读”
- Close icon
- The user question appears as a right-aligned bubble
- AI answer appears below with structured content
Use this answer:
“适合。TPS563201DDCR 是降压型 DC-DC 芯片，输入电压范围 4.5V~17V，支持从 5V 降到 3.3V。选型时还需要确认输出电流、外围电感电容、封装焊盘和散热条件。”

Below the answer, show compact info chips:
- 输入 4.5V~17V
- 输出电流 3A
- 封装 SOT-23-THIN-6
- 现货 327135

Add action buttons:
- “查看数据手册”
- “查看规格参数”
- “加入BOM”

Interaction 3: replacement recommendation
When the user taps “帮我找有库存的替代料”, show an AI replacement recommendation state.
The answer should say:
“以下替代料需要重点比较输入电压、输出电流、封装、引脚定义和外围参数，确认后再替换。”

Show 3 compact replacement product cards:
Card 1:
- TPS563200DDCR
- TI
- 降压型 3A
- 现货充足
- Button: “查看”

Card 2:
- SY8089AAC
- Silergy
- 降压型 3A
- 性价比替代
- Button: “查看”

Card 3:
- MP2315GJ
- MPS
- 降压型 3A
- 需确认封装
- Button: “查看”

Interaction 4: voice input
When tapping the voice icon, transform the input into a voice input component.
Voice idle state:
- Large rounded blue-purple voice bar
- Text: “按住说话”
- Secondary text: “松开发送，上滑取消”

Voice listening state:
- Text: “正在聆听…”
- Animated waveform or dotted audio visualization
- Subtle glow around the voice bar

Voice recognition result:
Show recognized text:
“帮我找有库存的替代料”
Then transition to the replacement recommendation answer state.

Required frames:
Create separate connected frames for:
1. 商品详情默认页 + compact AI input
2. AI bottom sheet + suggested questions
3. Text typed state
4. AI answer for 5V to 3.3V question
5. Replacement recommendation answer
6. Voice input idle
7. Voice listening
8. Voice recognized result

Prototype interactions:
- Tap AI解读 or AI input -> bottom sheet
- Tap suggested question -> answer state
- Type and send -> answer state
- Tap voice icon -> voice input idle
- Press voice bar -> listening state
- Release -> voice recognized result
- Tap close -> return to product detail page

Visual requirements:
- Keep the UI close to the existing LCSC product detail page.
- Use Chinese text throughout.
- Use blue as the main action color.
- Use a subtle blue-purple gradient only for the AI icon or voice bar.
- Keep technical information dense, readable, and professional.
- Avoid large decorative illustrations.
- Avoid making the AI panel look like a separate social chat app.
- The design should feel like a practical procurement assistant embedded in the product detail page.

Output:
Generate a polished, high-fidelity, editable interactive mobile prototype in Figma Make.