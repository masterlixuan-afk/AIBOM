# AIBOM 技能设计草案

更新时间：2026-06-02

## 说明

这里的“Skill”指立创商城 AI 小助手中的业务技能，不是 Codex 本地技能。

AIBOM Skill 的核心是业务编排：识别用户 BOM 处理意图，管理文件上传、BOM 解析、结果展示、偏好设置、偏好结构化、重新处理和结果输出。

第一期不要让 LLM 直接做 BOM 解析和 BOM 匹配。LLM 只参与自然语言理解、偏好抽取、话术生成和异常解释。

## Skill 名称

- 中文名：AIBOM
- 能力名：BOM 处理
- 意图名：bom_process

## 触发条件

当用户表达以下意图时，触发 AIBOM Skill：

- 上传 BOM
- 处理 BOM
- BOM 配单
- BOM 匹配
- 帮我看一下 BOM
- 帮我按价格/交期/品牌处理这份 BOM
- 这份清单帮我匹配一下
- 我有一份物料清单

如果用户没有上传文件，只表达了 BOM 处理意图，则进入上传引导。

如果用户已经上传文件，则进入解析流程。

如果用户已经有解析结果，并继续表达采购偏好，则进入偏好处理流程。

## 一期目标

把已有 BOM 能力接入 AI 小助手，形成移动端可用的基础闭环。

一期闭环包括：

- 识别 BOM 处理意图
- 引导上传 BOM 文件
- 调用已有 BOM 解析能力
- 展示解析/匹配结果
- 提供采购偏好设置
- 支持表单偏好
- 支持自然语言偏好
- 将自然语言偏好转换为结构化参数
- 调用已有 BOM 处理能力重新处理
- 输出处理结果

## 非目标

第一期不做：

- LLM 自主解析 BOM 文件
- LLM 自主匹配物料
- LLM 编造库存、价格、交期、替代料
- 图片 OCR 与图片 BOM 解析
- PDF 复杂表格解析
- 风险预警
- 降本方案

## 规则编排与 LLM 分工

### 规则编排负责

以下流程必须由规则、状态机或后端服务编排，不能交给 LLM 自由决定：

- 文件上传入口展示
- 文件类型校验
- 文件大小校验
- 文件上传状态
- 调用 BOM 解析 MCP 服务
- 调用 BOM 匹配服务
- 调用偏好处理服务
- 解析成功/失败分支
- 结果数据结构校验
- 表单字段展示
- 用户确认按钮
- 是否允许进入下一步
- 错误码到标准提示的映射
- 防止重复提交
- 会话状态保存

规则编排的原则：

- 涉及真实业务数据、价格、库存、交期、型号匹配的地方，用已有系统结果。
- 涉及流程跳转、按钮、表单、文件状态的地方，用确定性逻辑。
- 涉及可审计输出的地方，保留接口返回数据，不让 LLM 改写关键字段。

### LLM 负责

以下内容可以由 LLM 处理：

- 识别用户是否表达 BOM 处理意图
- 理解用户自然语言偏好
- 将自然语言偏好转换为结构化偏好参数
- 对解析失败原因做友好解释
- 对处理结果做摘要说明
- 根据结果引导用户下一步操作
- 在用户追问时解释字段含义

LLM 的原则：

- 只解释，不编造。
- 只抽取偏好，不直接生成匹配结果。
- 对低置信度偏好必须追问或让用户确认。
- 结构化偏好必须经用户确认后再调用处理服务。

## 推荐状态机

```text
idle
  ↓ 用户表达 BOM 意图
awaiting_upload
  ↓ 用户上传文件
file_uploaded
  ↓ 调用 BOM 解析服务
parsing
  ↓ 解析失败
parse_failed
  ↓ 用户重新上传
awaiting_upload

parsing
  ↓ 解析成功
parse_success
  ↓ 展示结果
result_displayed
  ↓ 用户设置偏好
preference_collecting
  ↓ 表单提交或自然语言偏好解析成功
preference_confirming
  ↓ 用户确认
preference_processing
  ↓ 处理完成
preference_result_displayed
```

## 工具/MCP 能力

### bom.parse

用途：解析用户上传的 BOM 文件。

入参示例：

```json
{
  "file_id": "file_123",
  "source": "ai_assistant_mobile",
  "user_id": "user_123"
}
```

出参示例：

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
      "package": "0402",
      "params": "100nF ±10% 50V X7R",
      "match_status": "matched",
      "recommended_model": "CL05B104KB54PNC",
      "brand": "SAMSUNG",
      "category": "贴片电容",
      "delivery_days": 1
    }
  ]
}
```

失败出参示例：

```json
{
  "success": false,
  "error_code": "UNSUPPORTED_FORMAT",
  "message": "文件格式暂不支持"
}
```

### bom.apply_preference

用途：按采购偏好重新处理 BOM。

入参示例：

```json
{
  "bom_id": "bom_123",
  "preference": {
    "price": "lowest",
    "delivery_days": 4,
    "brand_region": ["domestic_mainland"],
    "specified_brands": []
  }
}
```

出参示例：

```json
{
  "success": true,
  "summary": {
    "changed_count": 12,
    "unchanged_count": 16,
    "unsatisfied_count": 1
  },
  "items": []
}
```

### llm.extract_preference

用途：把用户自然语言偏好转换为结构化偏好。

入参示例：

```json
{
  "text": "优先国产品牌，交期 4 天内，价格尽量低",
  "supported_schema": {
    "price": ["lowest", "none"],
    "delivery_days": [1, 4, 7, 10, "custom"],
    "brand_region": ["domestic_mainland", "domestic_taiwan", "international"],
    "specified_brands": "string[]"
  }
}
```

出参示例：

```json
{
  "success": true,
  "confidence": 0.92,
  "preference": {
    "price": "lowest",
    "delivery_days": 4,
    "brand_region": ["domestic_mainland"],
    "specified_brands": []
  },
  "need_confirm": true,
  "confirm_text": "品牌优先国产，交期 4 天内，价格尽量低"
}
```

## UI 输出建议

### 上传引导卡

```json
{
  "type": "upload_card",
  "title": "上传 BOM 文件",
  "description": "我会帮你解析物料清单并匹配立创商城现货物料",
  "accept": [".xls", ".xlsx", ".csv"],
  "actions": [
    { "type": "upload", "label": "上传 BOM" },
    { "type": "link", "label": "查看 BOM 模板" }
  ]
}
```

### 解析结果卡

```json
{
  "type": "bom_result_summary",
  "title": "BOM 解析完成",
  "summary": {
    "total_count": 28,
    "matched_count": 25,
    "need_confirm_count": 2,
    "failed_count": 1
  },
  "actions": [
    { "type": "button", "label": "设置采购偏好", "action": "open_preference" },
    { "type": "button", "label": "查看表格版", "action": "open_table" },
    { "type": "button", "label": "导出报价单", "action": "export_quote" }
  ]
}
```

### 移动物料卡

```json
{
  "type": "bom_item_card",
  "line_no": 1,
  "raw_text": "100nF ±10% 50V X7R / 0402",
  "recommended_model": "CL05B104KB54PNC",
  "brand": "SAMSUNG",
  "status": "matched",
  "actions": [
    { "type": "button", "label": "查看详情", "action": "view_detail" },
    { "type": "button", "label": "更换", "action": "replace_item" }
  ]
}
```

### 偏好表单

```json
{
  "type": "preference_form",
  "title": "设置采购偏好",
  "fields": [
    {
      "name": "price",
      "label": "价格偏好",
      "component": "checkbox",
      "options": [
        { "label": "价格最优", "value": "lowest" }
      ]
    },
    {
      "name": "delivery_days",
      "label": "交期偏好",
      "component": "radio",
      "options": [
        { "label": "1 天内", "value": 1 },
        { "label": "4 天内", "value": 4 },
        { "label": "7 天内", "value": 7 },
        { "label": "10 天内", "value": 10 },
        { "label": "自定义", "value": "custom" }
      ]
    },
    {
      "name": "brand_region",
      "label": "品牌偏好",
      "component": "checkbox",
      "options": [
        { "label": "国产（内地）品牌", "value": "domestic_mainland" },
        { "label": "国产（台系）品牌", "value": "domestic_taiwan" },
        { "label": "国际品牌", "value": "international" }
      ]
    },
    {
      "name": "specified_brands",
      "label": "指定品牌",
      "component": "brand_selector"
    }
  ],
  "natural_language_input": {
    "enabled": true,
    "placeholder": "也可以直接说：优先国产品牌，交期 4 天内，价格尽量低"
  }
}
```

## 自然语言偏好处理规则

当用户通过自然语言表达偏好时：

1. 调用 LLM 抽取结构化偏好。
2. 如果置信度高，展示确认卡。
3. 如果置信度低，追问用户。
4. 用户确认后，调用 bom.apply_preference。

确认卡示例：

```json
{
  "type": "preference_confirm_card",
  "title": "请确认采购偏好",
  "items": [
    { "label": "品牌", "value": "国产品牌优先" },
    { "label": "交期", "value": "4 天内" },
    { "label": "价格", "value": "价格尽量低" }
  ],
  "actions": [
    { "type": "button", "label": "确认处理", "action": "confirm_apply_preference" },
    { "type": "button", "label": "修改偏好", "action": "edit_preference" }
  ]
}
```

## 异常处理

### 文件格式不支持

规则判断：

- 文件后缀不在白名单
- 文件 MIME 类型不支持

话术：

“暂时无法解析这个文件。建议上传 Excel 或 CSV 格式的 BOM 文件，并尽量包含原型号、品牌、封装、参数、数量等信息。”

### BOM 解析失败

规则判断：

- bom.parse 返回 success=false
- error_code 为 PARSE_FAILED

话术：

“这份 BOM 暂时没有解析成功，可能是表头不完整、字段缺失或内容格式不规范。你可以调整后重新上传，也可以查看 BOM 模板。”

### 偏好无法满足

规则判断：

- bom.apply_preference 返回 unsatisfied_count > 0

话术：

“已按你的偏好处理完成，但有部分物料未能完全满足条件。我已标记出来，你可以逐项查看原因或放宽偏好后重新处理。”

## Skill 编排伪代码

```text
on_user_message(message, session):
  intent = detect_intent(message)

  if intent == "bom_process" and no session.bom_id:
    if no uploaded_file:
      return upload_card
    return parse_uploaded_file(uploaded_file)

  if session.bom_id and message expresses preference:
    preference = llm.extract_preference(message)
    if preference.confidence < threshold:
      return ask_clarifying_question
    return preference_confirm_card(preference)

  if user_action == "submit_preference_form":
    return preference_confirm_card(form_preference)

  if user_action == "confirm_apply_preference":
    result = bom.apply_preference(session.bom_id, session.preference)
    return render_preference_result(result)
```

## 最重要的设计原则

- 入口像 AI：用户可以自然表达“帮我处理 BOM”。
- 过程像产品：上传、解析、确认、偏好、处理都要有明确状态。
- 结果像专业工具：型号、品牌、参数、价格、库存、交期必须来自已有 BOM 系统。
- LLM 只处理不确定语言，不处理确定业务数据。
- 表单保证确定性，自然语言提升效率。
