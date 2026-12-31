---
package: flow
date: 2026-12-31
title: معرفی Flow؛ یک فرایند یا یک تیم را به نمودار تبدیل کنید
lead: فهرست گره‌ها و خط‌ها یا فهرست افراد را بدهید و نموداری بگیرید که می‌شود در آن حرکت کرد. برای React، Vue و جاوااسکریپت خالص.
---
نموداری که با دست کشیده شده، همان روز اول درست است. بعد یک مرحله از کار عوض می‌شود یا یک نفر به تیم اضافه می‌شود و تصویر داخل مستندات قدیمی می‌ماند.

پکیج Flow نمودار را از روی داده می‌کشد. وقتی داده عوض شود، نمودار هم عوض می‌شود و لازم نیست کسی کادرها را جابه‌جا کند.

{{demo}}

## نصب پکیج

```sh
npm install @spirket/flow
```

این پکیج وابستگی ندارد و حجم هر ورودی آن بعد از gzip، بدون فریم‌ورک، کمتر از 5 KB است.

## کشیدن یک فرایند

هر گره یک شناسه و یک عنوان دارد و هر خط می‌گوید بعد از کدام گره به کدام گره می‌رسیم. شکل کارت را `type` تعیین می‌کند:

```tsx
'use client'
import { Flow, type Edge, type FlowNode } from '@spirket/flow/react'
import '@spirket/flow/style.css'

const nodes: FlowNode[] = [
  { id: 1, type: 'start', label: 'ثبت درخواست' },
  { id: 2, type: 'decision', label: 'تایید شد؟' },
  { id: 3, type: 'document', label: 'ارسال برای بازبینی' },
  { id: 4, type: 'end', label: 'انتشار تغییر' },
]
const edges: Edge[] = [
  { from: 1, to: 2 },
  { from: 2, to: 3, label: 'خیر' },
  { from: 2, to: 4, label: 'بله' },
  { from: 3, to: 2 },
]

export default function Approval() {
  return <Flow nodes={nodes} edges={edges} dir="rtl" minimap searchable />
}
```
```vue
<script setup lang="ts">
import { Flow, type Edge, type FlowNode } from '@spirket/flow/vue'
import '@spirket/flow/style.css'

const nodes: FlowNode[] = [
  { id: 1, type: 'start', label: 'ثبت درخواست' },
  { id: 2, type: 'decision', label: 'تایید شد؟' },
  { id: 3, type: 'document', label: 'ارسال برای بازبینی' },
  { id: 4, type: 'end', label: 'انتشار تغییر' },
]
const edges: Edge[] = [
  { from: 1, to: 2 },
  { from: 2, to: 3, label: 'خیر' },
  { from: 2, to: 4, label: 'بله' },
  { from: 3, to: 2 },
]
</script>

<template>
  <Flow :nodes="nodes" :edges="edges" dir="rtl" :minimap="true" :searchable="true" />
</template>
```

لازم نیست هیچ مختصاتی بنویسید. خط آخر به گره‌ی تصمیم برمی‌گردد و Flow آن را از کنار نمودار رد می‌کند.

## نمایش افراد یک شرکت

چارت سازمانی فقط یک فهرست لازم دارد که در آن هر نفر شناسه‌ی مدیر خود را دارد:

```tsx
import { OrgChart, type Person } from '@spirket/flow/react'

const team: Person[] = [
  { id: 1, name: 'سارا محمدی', role: 'مدیرعامل' },
  { id: 2, name: 'امید کریمی', role: 'محصول', parentId: 1 },
  { id: 3, name: 'نگار احمدی', role: 'فنی', parentId: 1 },
  { id: 4, name: 'آرش رضایی', role: 'طراح', parentId: 2 },
]

export const Team = () => <OrgChart data={team} dir="rtl" />
```

جدول کارمندان معمولا همین شکل را دارد، پس اغلب می‌توانید آن را بدون تغییر بدهید. با انتخاب یک مدیر، همه‌ی افراد زیر او بسته می‌شوند.

## نمایش قدم‌به‌قدم

خواندن یک فرایند بزرگ در یک نگاه سخت است. ترتیب گره‌ها را در `story` بنویسید تا خواننده با «قبلی» و «بعدی» از آن‌ها بگذرد:

```tsx
<Flow nodes={nodes} edges={edges} dir="rtl" story={[1, 2, 3, 2, 4]} />
```

این داستان یک بار به بازبینی می‌رود و برمی‌گردد، چون شناسه‌ی 2 دو بار در فهرست آمده است. خط‌های طی‌شده پررنگ می‌شوند.

## چه وقت سراغ ابزار دیگری بروید

پکیج Flow نمودار را نشان می‌دهد و آن را ویرایش نمی‌کند. کاربر نمی‌تواند کارتی را جابه‌جا کند یا خطی بکشد. اگر ویرایشگر نمودار می‌سازید، کتابخانه‌ای انتخاب کنید که برای همین کار ساخته شده است.

کارت‌ها هم ردیف‌به‌ردیف چیده می‌شوند و خطی که به عقب برمی‌گردد یا از یک ردیف می‌گذرد از کنار نمودار رد می‌شود. فرایندی با ده‌ها خط این‌چنینی شلوغ می‌شود، پس آن را به چند نمودار کوچک‌تر تقسیم کنید.

متن نوار ابزار را هم می‌توانید [به فارسی بنویسید](docs:docs/#languages).
