Create an interactive mobile app prototype for LCSC Mall, an electronics components shopping app.

Context:
The screen is a product detail page for an electronic component on LCSC Mall. The goal is to add an AI shopping assistant at the bottom of the product detail page, inspired by JD AI shopping assistant interaction patterns, but adapted for a professional electronics components marketplace.

Target device:
Mobile app, iPhone-size screen, 390px wide. Use a realistic product detail page layout.

Main product detail page:
Design a product detail page for an electronic component, such as an MCU, connector, sensor, power IC, or resistor/capacitor product.
Include typical LCSC Mall product information:
- Product image
- Product name and model number
- Manufacturer / brand
- Key specs
- Stock quantity
- Price tiers
- Delivery info
- Ratings or buyer notes
- Bottom action bar with store, customer service, cart, add to cart, and buy now

AI assistant default state:
At the bottom, above the system safe area and integrated with the product bottom action area, add a compact AI input bar.
The input bar should look lightweight and professional.
It should include:
- A rounded text input field
- Placeholder text related to the current product, for example:
  “Ask about specs, alternatives, compatibility...”
- A voice icon button on the right side of the input
- The AI input should feel like a shopping assistant for technical product questions, not a generic chatbot

Interaction 1: tap the input field
When the user taps the AI input field, show a bottom sheet panel sliding up from the bottom.
The product detail page behind it should remain visible but partially covered.
The bottom sheet should include:
- A short title such as “Ask AI about this product”
- 4 preset suggested questions as tappable rows:
  1. “Is this component compatible with 3.3V systems?”
  2. “What are the key differences from similar models?”
  3. “Can you recommend replacement parts?”
  4. “What should I check before buying this component?”
- Each suggested question should have a small arrow icon on the right
- At the bottom of the sheet, include a text input field with placeholder:
  “Ask AI...”
- Include a voice icon button on the right of the input field
- Include a send button when text is entered

Interaction 2: typing and sending a question
Create a state where the user types:
“Can this part replace STM32F103C8T6?”
After tapping send, show an AI answer panel or chat-style bottom sheet.
The answer view should include:
- The user question as a small right-aligned bubble
- A loading or processing state briefly represented visually
- An AI response explaining the answer in a professional electronics-shopping tone
Example answer:
“Based on the current product specs, this part may not be a direct replacement for STM32F103C8T6. Please compare package type, pin count, operating voltage, flash size, peripherals, and firmware compatibility before purchasing.”
- Add structured comparison chips or mini rows:
  “Package”, “Voltage”, “Pinout”, “Flash”, “Stock”
- Keep the answer concise and useful for purchase decisions

Interaction 3: preset question
When the user taps a preset suggested question, open the AI answer panel directly.
Use the question:
“What should I check before buying this component?”
The AI answer should list practical checks:
- Package and footprint
- Voltage range
- Current rating or power rating
- Operating temperature
- Manufacturer lifecycle status
- Stock and delivery time
- Alternative models

Interaction 4: voice input mode
When the user taps the voice icon, transform the text input into a voice input component.
Show a large rounded purple or blue voice bar at the bottom with text:
“Hold to talk”
When pressing and holding, show an active listening state:
- Animated waveform or dotted audio visualization
- Text changes to “Listening... release to send”
- Subtle glow around the voice bar
After release, show a voice recognition result:
“Find a compatible replacement with stock”
Then show the AI answer panel with recommended replacement part cards.

AI answer with product recommendations:
Create a state where AI recommends replacement products.
Show 2 to 3 compact product cards with:
- Product model
- Brand
- Key specs
- Stock
- Price
- A small “View” button
The layout should be optimized for mobile and not feel crowded.

Visual style:
Use a clean, professional, mobile e-commerce UI style suitable for LCSC Mall.
Avoid copying JD’s exact colors or branding.
Use LCSC-inspired professional colors:
- White and light gray backgrounds
- Blue as the main functional color
- A small amount of purple/blue gradient only for the AI assistant accent
- Clear black text for product information
- Subtle borders and shadows
- Rounded input fields, but keep the design technical and business-like

Important design requirements:
- The AI assistant should feel integrated into the product detail page, not like a separate chat app.
- The bottom AI input must not block the main add-to-cart and buy buttons in the default state.
- The interaction should be easy to demonstrate by clicking through states.
- Use multiple frames/screens to represent each state clearly:
  1. Product detail page with default AI input
  2. Input focused with suggested questions bottom sheet
  3. Typed question state
  4. AI answering state
  5. Preset question answer state
  6. Voice input idle state
  7. Voice input listening state
  8. Voice recognition result and replacement recommendations

Prototype behavior:
Connect the frames with tappable interactions:
- Tap input field -> suggested questions bottom sheet
- Tap preset question -> AI answer panel
- Tap voice icon -> voice input mode
- Press voice bar -> listening state
- Release voice bar -> recognized question and AI recommendations
- Tap close icon -> return to product detail page

Output:
Generate a polished, high-fidelity interactive prototype with realistic mobile UI details, clear component hierarchy, and editable layers.