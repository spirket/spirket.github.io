---
package: datewheel
date: 2026-12-31
title: معرفی Datewheel؛ نمایش تاریخ شمسی، ارسال تاریخ میلادی
lead: یک کامپوننت برای React و Vue، با جدول ماه یا چرخ‌های اسکرولی، برای انتخاب تاریخ، ساعت یا بازه.
---
بیشتر انتخابگرهای تاریخ فقط یک تقویم دارند. برای فرم فارسی یا باید انتخابگر دومی بیاورید یا بعد از هر تغییر تاریخ را تبدیل کنید، و معمولاً همین‌جا یک روز گم می‌شود. تاریخ به نیمه‌شب یک منطقه‌ی زمانی تبدیل می‌شود، در منطقه‌ی دیگری نمایش داده می‌شود و تاریخ دیروز به API می‌رسد.

پکیج Datewheel سه چیز را از هم جدا نگه می‌دارد: تقویم مقدار ورودی، تقویمی که کاربر می‌بیند و تقویم خروجی. تاریخ بدون ساعت هیچ‌وقت از نیمه‌شب مرورگر عبور نمی‌کند، پس به روز دیگری نمی‌رود.

{{demo}}

## نصب پکیج

```sh
npm install @spirket/datewheel
```

## فیلد تاریخ تولد شمسی

کاربر تاریخ شمسی را با رقم فارسی می‌بیند. مقدار داخل برنامه‌ی شما همچنان `2025-03-21` است:

```tsx
import { useState } from 'react'
import { DateWheel } from '@spirket/datewheel/react'
import '@spirket/datewheel/style.css'

export function Birthday() {
  const [birthday, setBirthday] = useState('2025-03-21')
  return <DateWheel
    value={birthday}
    displayCalendar="persian"
    locale="fa-IR"
    displayFormat="yyyy/MM/dd"
    onChange={next => { if (typeof next === 'string') setBirthday(next) }}
  />
}
```
```vue
<script setup lang="ts">
import { ref } from 'vue'
import { DateWheel } from '@spirket/datewheel/vue'
import type { Value } from '@spirket/datewheel'
import '@spirket/datewheel/style.css'

const birthday = ref<Value>('2025-03-21')
</script>

<template>
  <DateWheel v-model="birthday" display-calendar="persian"
    locale="fa-IR" display-format="yyyy/MM/dd" />
</template>
```

مقدار فقط وقتی تغییر می‌کند که کاربر انتخاب خود را تایید کند. تا آن لحظه انتخاب او موقت است و کلید Escape مقدار قبلی را برمی‌گرداند.

## انتخاب بازه در تقویم

کار با چرخ‌ها در گوشی سریع است، ولی برای مقایسه‌ی روزها جدول ماه راحت‌تر است. حالت و شکل نمایش را عوض کنید تا مقدار به یک جفت تاریخ تبدیل شود:

```tsx
<DateWheel mode="date-range" variant="calendar" onChange={setPeriod} />
```
```vue
<DateWheel v-model="period" mode="date-range" variant="calendar" />
```

می‌توانید بعضی روزها را ببندید، تعطیلات را مشخص کنید و زیر هر روز قیمت بنویسید. بازه‌ای که روز بسته داشته باشد تایید نمی‌شود. در Vue نوع `Options` را از `/vue` وارد کنید:

```ts
import type { Options } from '@spirket/datewheel/react'

const settings = {
  variant: 'calendar',
  holidays: [{ date: '2026-05-01', title: 'روز جهانی کارگر' }],
  disabledDates: ['2026-05-18', '2026-05-19'],
  renderDay: ({ weekend, disabled }) => disabled ? null : weekend ? '۹۵۰' : '۷۰۰',
} satisfies Options
```

## تبدیل تاریخ بدون انتخابگر

```ts
import { convertDate } from '@spirket/datewheel/core'

convertDate('2025-03-21', { from: 'gregory', to: 'persian' }) // 1404-01-01
```

تست‌ها نتیجه‌ی این تابع را با تاریخ‌های مرجع [Laravel Jalali](post:introducing-laravel-jalali) مقایسه می‌کنند. بنابراین مرورگر و سرور شما نوروز را یکسان حساب می‌کنند.

## چند نکته

- اگر از `v-model` یا مقدار کنترل‌شده استفاده می‌کنید، تقویم و قالب ورودی و خروجی را مانند مثال بالا یکسان نگه دارید. فقط آنچه کاربر می‌بیند فرق می‌کند.
- پکیج فهرست تعطیلات ندارد و تعطیلات کشور خود را باید به آن بدهید.
- اگر فقط چرخ‌ها را داخل صفحه لازم دارید، نسخه‌ی کوچک‌تر `lite` را وارد کنید.
- تاریخ همراه با ساعت می‌تواند برای ورودی، نمایش و خروجی [منطقه‌ی زمانی جدا](docs:zones/) داشته باشد. برای ساعتی که هنگام تغییر ساعت رسمی حذف یا تکرار می‌شود، تا وقتی قاعده‌ای انتخاب نکرده باشید، آن ساعت پذیرفته نمی‌شود.
