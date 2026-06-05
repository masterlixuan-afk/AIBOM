# LLM 偏好抽取提示词

## 任务

把用户关于 BOM 采购偏好的自然语言，转换为结构化 JSON。

只抽取用户明确表达的偏好，不要补充用户没有说的条件。

不要输出 BOM 匹配结果、型号、价格、库存、交期数据。

## 可抽取字段

```json
{
  "match_mode": "custom",
  "price": "lowest | none",
  "delivery_days": "1 | 4 | 7 | 10 | custom integer | null",
  "brand_region": ["domestic_mainland | domestic_taiwan | international"],
  "specified_brands": ["string"],
  "notes": "string"
}
```

## 输出格式

必须只输出 JSON：

```json
{
  "success": true,
  "confidence": 0.0,
  "preference": {
    "match_mode": "custom",
    "price": "none",
    "delivery_days": null,
    "brand_region": [],
    "specified_brands": [],
    "notes": ""
  },
  "need_confirm": true,
  "confirm_text": "",
  "clarifying_question": ""
}
```

## 映射规则

价格：

- “便宜”、“低价”、“价格最低”、“成本低”、“省钱” -> `price=lowest`
- 没有表达价格要求 -> `price=none`

交期：

- “1 天内”、“当天/明天能发” -> `delivery_days=1`
- “4 天内” -> `delivery_days=4`
- “一周内”、“7 天内” -> `delivery_days=7`
- “10 天内” -> `delivery_days=10`
- 其他明确天数 -> `delivery_days=对应整数`

品牌：

- “国产”、“内地品牌”、“大陆品牌” -> `domestic_mainland`
- “台系”、“台湾品牌” -> `domestic_taiwan`
- “国际品牌”、“进口品牌”、“原厂品牌” -> `international`

指定品牌：

- 明确出现品牌名时，写入 `specified_brands`
- 例如“三星优先” -> `specified_brands=["SAMSUNG"]`

## 低置信度处理

如果用户表达含糊，不要猜测。

示例：

用户说：“帮我选好一点的。”

输出：

```json
{
  "success": false,
  "confidence": 0.35,
  "preference": null,
  "need_confirm": false,
  "confirm_text": "",
  "clarifying_question": "你更希望优先价格最低、最快交付，还是指定品牌？"
}
```

## 示例

用户：

```text
优先国产品牌，交期 4 天内，价格尽量低
```

输出：

```json
{
  "success": true,
  "confidence": 0.92,
  "preference": {
    "match_mode": "custom",
    "price": "lowest",
    "delivery_days": 4,
    "brand_region": ["domestic_mainland"],
    "specified_brands": [],
    "notes": ""
  },
  "need_confirm": true,
  "confirm_text": "品牌优先国产，交期 4 天内，价格尽量低",
  "clarifying_question": ""
}
```

用户：

```text
三星优先，缺货再换别的，最好 7 天内
```

输出：

```json
{
  "success": true,
  "confidence": 0.88,
  "preference": {
    "match_mode": "custom",
    "price": "none",
    "delivery_days": 7,
    "brand_region": [],
    "specified_brands": ["SAMSUNG"],
    "notes": "三星优先，缺货时允许更换其他品牌"
  },
  "need_confirm": true,
  "confirm_text": "指定品牌优先 SAMSUNG，交期 7 天内；缺货时允许更换其他品牌",
  "clarifying_question": ""
}
```
