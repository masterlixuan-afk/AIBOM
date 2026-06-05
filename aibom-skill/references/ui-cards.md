# AIBOM UI 卡片协议

## 上传卡

```json
{
  "type": "upload_card",
  "title": "上传 BOM 文件",
  "description": "我会帮你解析物料清单，并匹配立创商城现货物料",
  "accept": [".xls", ".xlsx", ".csv"],
  "actions": [
    {
      "type": "upload",
      "label": "上传 BOM"
    },
    {
      "type": "link",
      "label": "查看 BOM 模板",
      "action": "open_bom_template"
    }
  ]
}
```

## 解析中卡

```json
{
  "type": "loading_card",
  "title": "正在解析 BOM",
  "description": "我正在识别物料信息并匹配商城现货，请稍候"
}
```

## 解析结果汇总卡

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
    {
      "type": "button",
      "label": "设置采购偏好",
      "action": "open_preference"
    },
    {
      "type": "button",
      "label": "查看表格版",
      "action": "open_table"
    },
    {
      "type": "button",
      "label": "导出报价单",
      "action": "export_quote"
    }
  ]
}
```

## 物料卡

```json
{
  "type": "bom_item_card",
  "line_no": 1,
  "raw_text": "100nF ±10% 50V X7R / 0402",
  "status": "matched",
  "recommended_model": "CL05B104KB54PNC",
  "brand": "SAMSUNG",
  "package": "0402",
  "params": "100nF ±10% 50V X7R",
  "delivery_days": 1,
  "actions": [
    {
      "type": "button",
      "label": "查看详情",
      "action": "view_detail"
    },
    {
      "type": "button",
      "label": "更换",
      "action": "replace_item"
    }
  ]
}
```

## 偏好快捷卡

```json
{
  "type": "preference_quick_card",
  "title": "设置采购偏好",
  "description": "你可以选择常用偏好，也可以直接告诉我你的采购要求",
  "quick_actions": [
    {
      "label": "价格最低",
      "preference": {
        "price": "lowest"
      }
    },
    {
      "label": "最快交付",
      "preference": {
        "delivery_days": 1
      }
    },
    {
      "label": "国产品牌优先",
      "preference": {
        "brand_region": ["domestic_mainland"]
      }
    },
    {
      "label": "国际品牌优先",
      "preference": {
        "brand_region": ["international"]
      }
    },
    {
      "label": "自定义偏好",
      "action": "open_preference_form"
    }
  ],
  "natural_language_input": {
    "enabled": true,
    "placeholder": "例如：优先国产品牌，交期 4 天内，价格尽量低"
  }
}
```

## 偏好表单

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
        {
          "label": "价格最优",
          "value": "lowest"
        }
      ]
    },
    {
      "name": "delivery_days",
      "label": "交期偏好",
      "component": "radio",
      "options": [
        {
          "label": "1 天内",
          "value": 1
        },
        {
          "label": "4 天内",
          "value": 4
        },
        {
          "label": "7 天内",
          "value": 7
        },
        {
          "label": "10 天内",
          "value": 10
        },
        {
          "label": "自定义",
          "value": "custom"
        }
      ]
    },
    {
      "name": "brand_region",
      "label": "品牌偏好",
      "component": "checkbox",
      "options": [
        {
          "label": "国产（内地）品牌",
          "value": "domestic_mainland"
        },
        {
          "label": "国产（台系）品牌",
          "value": "domestic_taiwan"
        },
        {
          "label": "国际品牌",
          "value": "international"
        }
      ]
    },
    {
      "name": "specified_brands",
      "label": "指定品牌",
      "component": "brand_selector"
    }
  ],
  "actions": [
    {
      "type": "button",
      "label": "确认偏好",
      "action": "submit_preference_form"
    }
  ]
}
```

## 偏好确认卡

```json
{
  "type": "preference_confirm_card",
  "title": "请确认采购偏好",
  "items": [
    {
      "label": "品牌",
      "value": "国产品牌优先"
    },
    {
      "label": "交期",
      "value": "4 天内"
    },
    {
      "label": "价格",
      "value": "价格尽量低"
    }
  ],
  "actions": [
    {
      "type": "button",
      "label": "确认处理",
      "action": "confirm_apply_preference"
    },
    {
      "type": "button",
      "label": "修改偏好",
      "action": "edit_preference"
    }
  ]
}
```

## 偏好处理结果卡

```json
{
  "type": "preference_result_summary",
  "title": "已按偏好处理完成",
  "summary": {
    "total_count": 28,
    "changed_count": 12,
    "unchanged_count": 15,
    "unsatisfied_count": 1
  },
  "actions": [
    {
      "type": "button",
      "label": "查看变更项",
      "action": "view_changed_items"
    },
    {
      "type": "button",
      "label": "继续调整偏好",
      "action": "open_preference"
    },
    {
      "type": "button",
      "label": "导出报价单",
      "action": "export_quote"
    }
  ]
}
```
