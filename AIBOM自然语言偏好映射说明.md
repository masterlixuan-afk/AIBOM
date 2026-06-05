# AIBOM 自然语言偏好映射说明

更新时间：2026-06-04

## 文档目的

本文档用于说明 AIBOM 中“用户自然语言输入”与“BOM 匹配偏好参数”之间的映射关系，并作为对接 LLM API 的产品与研发说明。

核心目标：

- 用户可以用自然语言表达采购偏好。
- LLM 负责把自然语言归类为已有 BOM 偏好能力支持的结构化参数。
- 后端拿到结构化参数后，调用已有 BOM 偏好处理能力。
- 如果用户表达的要求属于修改匹配方式，但是未明确具体诉求，LLM 进行用户偏好诉求引导。
- 如果用户表达的要求不属于当前偏好设置范围，LLM 不应强行归类，而应返回不可映射原因和引导话术。

## 处理原则

LLM 只做“语义归类”，不做 BOM 匹配。

LLM 不允许输出或编造以下内容：

- 推荐型号
- 替代型号
- 库存
- 价格
- 交期结果
- 降本金额
- 风险结论

这些结果必须由已有 BOM 服务返回。

LLM 允许处理：

- 判断用户是否表达了采购偏好
- 抽取价格偏好
- 抽取交期偏好
- 抽取品牌类型偏好
- 抽取指定品牌
- 判断用户是否提出了可被理解的匹配方式要求
- 判断用户要求是否不属于偏好设置范围
- 生成确认文案或引导文案

## 偏好字段定义

### 1. 价格偏好

字段名：`price_preference`

可选值：

| 值 | 含义 |
|---|---|
| `lowest_price` | 价格最优 |
| `none` | 无价格偏好 |

用户表达示例：

| 用户输入 | 映射结果 |
|---|---|
| 价格最低 | `lowest_price` |
| 选便宜的 | `lowest_price` |
| 帮我省钱 | `lowest_price` |
| 成本低一点 | `lowest_price` |
| 按最低价处理 | `lowest_price` |

### 2. 交期偏好

字段名：`delivery_preference`

可选值：

| 值 | 含义 |
|---|---|
| `1` | 1 天内 |
| `4` | 4 天内 |
| `7` | 7 天内 |
| `10` | 10 天内 |
| 自定义整数 | 用户明确输入的其他天数 |
| `null` | 无交期偏好 |

用户表达示例：

| 用户输入 | 映射结果 |
|---|---|
| 最快交付 | `1` |
| 发货要快 | `1` |
| 有现货的 | `1` |
| 1 天内能发 | `1` |
| 要现货 | `1` |
| 不要订货 | `1` |
| 不要代购 | `1` |
| 4 天内 | `4` |
| 一周内 | `7` |
| 7 天内 | `7` |
| 10 天内 | `10` |
| 两周内 | `14` |

说明：

- 如果业务不希望把“最快交付”默认映射为 1 天内，可改为让 LLM 返回 `need_clarify=true`。

### 3. 品牌类型偏好

字段名：`brand_region_preference`

可选值：

| 值 | 含义 |
|---|---|
| `domestic_mainland` | 国产（内地）品牌 |
| `domestic_taiwan` | 国产（台系）品牌 |
| `international` | 国际品牌 |
| 空数组 | 无品牌类型偏好 |

用户表达示例：

| 用户输入 | 映射结果 |
|---|---|
| 优先国产 | `domestic_mainland` |
| 国产品牌优先 | `domestic_mainland` |
| 国内品牌 | `domestic_mainland` |
| 台系品牌 | `domestic_taiwan` |
| 台湾品牌优先 | `domestic_taiwan` |
| 要国际品牌 | `international` |
| 进口品牌优先 | `international` |
| 国外的牌子优先 | `international` |

说明：

- “国产”默认映射为 `domestic_mainland`。
- 如果用户明确说“国产台系”，映射为 `domestic_taiwan`。
- 如果用户同时说“国产和国际都可以”，可同时返回国产与国际品牌。
- 如果用户说“不要国产的”，可同时返回 台系与 国际品牌
- 如果用户说“不要国外的”，可同时返回 台系与 国产品牌

### 4. 指定品牌

字段名：`specified_brands`

字段类型：字符串数组。

用户表达示例：

| 用户输入 | 映射结果 |
|---|---|
| 三星优先 | `["SAMSUNG"]` |
| 优先用国巨 | `["YAGEO"]` |
| 尽量选厚声 | `["UNI-ROYAL"]` |
| 不要三星，优先风华 | `["FH"]`，并在 `notes` 中保留“不要三星” |

说明：

- 品牌名称标准化建议由后端品牌库处理。
- LLM 可以抽取用户说出的品牌文本，但不应自行判断品牌是否存在。
- 如果品牌命中品牌库失败，应由后端或品牌选择组件引导用户确认。

## 偏好设置范围

当前自然语言偏好只允许映射到以下能力：

- 价格最优
- 交期偏好
- 品牌类型偏好
- 指定品牌

如果用户表达的要求不属于以上范围，应返回“不属于偏好设置范围”，不要硬归类。

## 不属于偏好设置范围的表达

| 用户输入 | 处理方式 |
|---|---|
| 质量最好的 | 不归类，提示暂不支持按质量最优处理 |
| 寿命最长的 | 不归类，提示暂不支持按寿命处理 |
| 风险最低的 | 不归类，提示暂不支持风险预警 |
| 帮我做降本方案 | 不归类，提示暂不支持降本方案 |
| 帮我规避停产风险 | 不归类，提示暂不支持停产风险预警 |
| 选性能最好的 | 不归类，提示暂不支持性能最优处理 |
| 可靠性最高的 | 不归类，提示暂不支持可靠性最优处理 |


## 表达歧义

用户表达的态度是当前匹配的结果不满足，但是未提供具体的要求，进行追问。

| 用户输入 | 处理方式 |
|---|---|
| 匹配的不是我要的 | 询问客户是哪方面不符合要求，可以输出价格偏好、交期偏好等 |
| 匹配的太差 | 表示抱歉，询问客户是哪方面不符合要求，可以输出价格偏好、交期偏好等 |


## LLM API 输入

后端调用 LLM API 时，建议传入以下内容：

```json
{
  "scene": "aibom_preference_mapping",
  "user_text": "优先国产品牌，交期 4 天内，价格尽量低",
  "supported_preferences": {
    "price_preference": ["lowest_price", "none"],
    "delivery_preference": [1, 4, 7, 10, "custom_integer", null],
    "brand_region_preference": [
      "domestic_mainland",
      "domestic_taiwan",
      "international"
    ],
    "specified_brands": "string[]"
  },
  "current_bom_id": "bom_123",
  "current_preference": null
}
```

说明：

- `user_text` 是用户输入的自然语言偏好。
- `supported_preferences` 用于约束 LLM 只能输出已有能力支持的字段。
- `current_bom_id` 只用于上下文关联，LLM 不需要读取 BOM 明细。
- `current_preference` 用于支持用户在已有偏好上继续修改。

## LLM API 输出

LLM 必须只输出 JSON，不输出 Markdown 或解释性文本。

```json
{
  "is_preference_request": true,
  "mapping_status": "mapped",
  "confidence": 0.92,
  "preference": {
    "price_preference": "lowest_price",
    "delivery_preference": 4,
    "brand_region_preference": ["domestic_mainland"],
    "specified_brands": [],
    "notes": ""
  },
  "confirm_text": "品牌优先国产，交期 4 天内，价格尽量低",
  "message_to_user": "我理解你的偏好是：品牌优先国产、交期 4 天内、价格尽量低。是否按这个偏好重新处理 BOM？",
  "need_user_confirm": true,
  "need_clarify": false,
  "clarifying_question": ""
}
```

### 输出字段说明

| 字段 | 类型 | 说明 |
|---|---|---|
| `is_preference_request` | boolean | 用户是否在表达采购偏好 |
| `mapping_status` | string | `mapped`、`unsupported`、`ambiguous`、`not_preference` |
| `confidence` | number | 归类置信度，0 到 1 |
| `preference` | object/null | 结构化偏好 |
| `confirm_text` | string | 给用户确认用的偏好摘要 |
| `message_to_user` | string | 可直接展示给用户的话术 |
| `need_user_confirm` | boolean | 是否需要用户确认 |
| `need_clarify` | boolean | 是否需要追问 |
| `clarifying_question` | string | 追问问题 |

## 输出状态

### 1. 成功映射

适用场景：

用户输入能明确映射到价格、交期、品牌类型、指定品牌。

```json
{
  "is_preference_request": true,
  "mapping_status": "mapped",
  "confidence": 0.92,
  "preference": {
    "price_preference": "lowest_price",
    "delivery_preference": 4,
    "brand_region_preference": ["domestic_mainland"],
    "specified_brands": [],
    "notes": ""
  },
  "confirm_text": "品牌优先国产，交期 4 天内，价格尽量低",
  "message_to_user": "我理解你的偏好是：品牌优先国产、交期 4 天内、价格尽量低。是否按这个偏好重新处理 BOM？",
  "need_user_confirm": true,
  "need_clarify": false,
  "clarifying_question": ""
}
```

### 2. 不属于偏好设置范围

适用场景：

用户表达的是风险、降本、质量、寿命、可靠性等当前偏好能力不支持的要求。

```json
{
  "is_preference_request": true,
  "mapping_status": "unsupported",
  "confidence": 0.9,
  "preference": null,
  "confirm_text": "",
  "message_to_user": "这个要求暂不属于当前偏好设置范围。目前可以按价格、交期、品牌类型、指定品牌来处理 BOM。",
  "need_user_confirm": false,
  "need_clarify": false,
  "clarifying_question": ""
}
```

### 3. 表达有歧义

适用场景：

用户表达了偏好，但无法判断具体对应哪个字段。

例如：

- 帮我选好一点的
- 按更合适的来
- 选稳定一点的

```json
{
  "is_preference_request": true,
  "mapping_status": "ambiguous",
  "confidence": 0.45,
  "preference": null,
  "confirm_text": "",
  "message_to_user": "你希望优先价格最低、最快交付，还是指定品牌？",
  "need_user_confirm": false,
  "need_clarify": true,
  "clarifying_question": "你希望优先价格最低、最快交付，还是指定品牌？"
}
```

### 4. 不是偏好请求

适用场景：

用户不是在设置偏好，而是在闲聊、询问字段含义或执行其他操作。

```json
{
  "is_preference_request": false,
  "mapping_status": "not_preference",
  "confidence": 0.86,
  "preference": null,
  "confirm_text": "",
  "message_to_user": "",
  "need_user_confirm": false,
  "need_clarify": false,
  "clarifying_question": ""
}
```

## 典型映射样例

| 用户输入 | mapping_status | 结构化结果 |
|---|---|---|
| 价格最低 | `mapped` | `price_preference=lowest_price` |
| 选便宜点的 | `mapped` | `price_preference=lowest_price` |
| 4 天内能到 | `mapped` | `delivery_preference=4` |
| 一周内交付 | `mapped` | `delivery_preference=7` |
| 优先国产 | `mapped` | `brand_region_preference=["domestic_mainland"]` |
| 进口品牌优先 | `mapped` | `brand_region_preference=["international"]` |
| 三星优先 | `mapped` | `specified_brands=["SAMSUNG"]` |
| 国产优先，价格低一点 | `mapped` | `brand_region_preference=["domestic_mainland"]`, `price_preference=lowest_price` |
| 4 天内，优先国巨 | `mapped` | `delivery_preference=4`, `specified_brands=["YAGEO"]` |
| 选质量最好的 | `unsupported` | 不输出偏好 |
| 帮我规避停产风险 | `unsupported` | 不输出偏好 |
| 帮我选好一点 | `ambiguous` | 追问用户 |

## 后端处理逻辑

```mermaid
flowchart TD
  A["用户在 BOM 结果后输入文字"] --> B["后端调用 LLM API"]
  B --> C{"mapping_status"}

  C -- "mapped" --> D["后端展示偏好确认"]
  D --> E{"用户确认"}
  E -- "确认" --> F["调用 BOM 偏好处理能力"]
  E -- "修改" --> G["回到偏好设置"]

  C -- "unsupported" --> H["返回范围外提示"]
  H --> G

  C -- "ambiguous" --> I["返回追问问题"]
  I --> A

  C -- "not_preference" --> J["交给其他意图或普通对话处理"]
```

## Prompt 建议

系统提示词建议：

```text
你是立创商城 AIBOM 的采购偏好归类器。
你的任务是把用户自然语言偏好映射为已有 BOM 偏好能力支持的结构化 JSON。

当前只支持以下偏好：
1. 价格最优
2. 交期偏好
3. 品牌类型偏好：国产内地、国产台系、国际品牌
4. 指定品牌

不要生成 BOM 匹配结果。
不要生成型号、库存、价格、交期结果。
不要把不支持的要求强行映射到已有字段。

如果用户要求不属于偏好设置范围，返回 mapping_status=unsupported。
如果用户表达有歧义，返回 mapping_status=ambiguous 并给出追问。
如果用户不是在表达偏好，返回 mapping_status=not_preference。
如果可以映射，返回 mapping_status=mapped，并输出结构化 preference。

必须只输出 JSON。
```

## 与表单偏好的关系

表单偏好不需要调用 LLM。

当用户通过表单选择偏好时：

```text
前端表单值 -> 后端 -> BOM 偏好处理能力
```

当用户通过自然语言表达偏好时：

```text
用户自然语言 -> LLM API 归类 -> 用户确认 -> 后端 -> BOM 偏好处理能力
```

因此，LLM API 只用于自然语言偏好归类，不用于表单偏好提交。
