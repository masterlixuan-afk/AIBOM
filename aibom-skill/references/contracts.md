# AIBOM 接口与数据协议

## bom.parse

用途：解析用户上传的 BOM 文件，并返回已有 BOM 系统的解析/匹配结果。

入参：

```json
{
  "file_id": "file_123",
  "source": "ai_assistant_mobile",
  "user_id": "user_123",
  "session_id": "session_123"
}
```

成功出参：

```json
{
  "success": true,
  "bom_id": "bom_123",
  "summary": {
    "total_count": 28,
    "matched_count": 25,
    "need_confirm_count": 2,
    "failed_count": 1
  },
  "items": [
    {
      "line_no": 1,
      "raw_text": "100nF ±10% 50V X7R 0402",
      "original_model": "",
      "original_brand": "",
      "original_package": "0402",
      "original_params": "100nF ±10% 50V X7R",
      "match_status": "matched",
      "recommended_model": "CL05B104KB54PNC",
      "recommended_brand": "SAMSUNG",
      "category": "贴片电容",
      "package": "0402",
      "params": "100nF ±10% 50V X7R",
      "delivery_days": 1,
      "stock_qty": 10000,
      "price": null,
      "reason": ""
    }
  ]
}
```

失败出参：

```json
{
  "success": false,
  "error_code": "PARSE_FAILED",
  "message": "文件解析失败"
}
```

推荐错误码：

```json
{
  "UNSUPPORTED_FORMAT": "文件格式不支持",
  "FILE_TOO_LARGE": "文件过大",
  "PARSE_FAILED": "解析失败",
  "EMPTY_BOM": "未识别到有效物料",
  "SERVICE_UNAVAILABLE": "服务不可用"
}
```

## bom.apply_preference

用途：按用户采购偏好重新处理 BOM。

入参：

```json
{
  "bom_id": "bom_123",
  "user_id": "user_123",
  "preference": {
    "match_mode": "custom",
    "price": "lowest",
    "delivery_days": 4,
    "brand_region": ["domestic_mainland"],
    "specified_brands": [],
    "notes": ""
  }
}
```

字段说明：

- `match_mode`：`system` 或 `custom`
- `price`：`lowest` 或 `none`
- `delivery_days`：`1`、`4`、`7`、`10` 或自定义整数
- `brand_region`：`domestic_mainland`、`domestic_taiwan`、`international`
- `specified_brands`：指定品牌列表

成功出参：

```json
{
  "success": true,
  "summary": {
    "total_count": 28,
    "changed_count": 12,
    "unchanged_count": 15,
    "unsatisfied_count": 1
  },
  "items": [
    {
      "line_no": 1,
      "change_status": "changed",
      "before_model": "CL05B104KB54PNC",
      "after_model": "CC0402KRX7R9BB104",
      "after_brand": "YAGEO",
      "satisfied": true,
      "unsatisfied_reason": ""
    }
  ]
}
```

## llm.extract_preference

用途：把用户自然语言偏好转为结构化采购偏好。

入参：

```json
{
  "text": "优先国产品牌，交期 4 天内，价格尽量低",
  "current_preference": null,
  "supported_schema": {
    "price": ["lowest", "none"],
    "delivery_days": [1, 4, 7, 10, "custom"],
    "brand_region": ["domestic_mainland", "domestic_taiwan", "international"],
    "specified_brands": "string[]"
  }
}
```

出参：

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

低置信度出参：

```json
{
  "success": false,
  "confidence": 0.48,
  "preference": null,
  "need_confirm": false,
  "confirm_text": "",
  "clarifying_question": "你希望优先价格最低，还是优先最快交付？"
}
```
