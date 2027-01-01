---
package: cardface
date: 2026-12-31
title: معرفی Cardface؛ نمایش کارت بانکی از روی شماره‌ی آن
lead: هم‌زمان با تایپ کاربر، کارت رنگ، لوگو و چیدمان بانک خودش را می‌گیرد. برای React، Vue و جاوااسکریپت خالص.
---
شماره‌ی کارت طولانی است و کاربر آن را از روی یک کارت کوچک وارد می‌کند. وقتی فرم همان کارت را روی صفحه نشان می‌دهد، کاربر همان لحظه می‌بیند که کارت درست را برداشته است.

پکیج Cardface این کارت را از روی شماره می‌کشد. رقم‌های اول شبکه را مشخص می‌کنند، مانند Visa یا UnionPay، و شش رقم اول بانک را. پکیج ۱۷٬۳۶۲ بانک در ۲۱۷ کشور را می‌شناسد. ۱۶۹ بانک، مانند Chase، Nubank و بانک ملی، کارتی با رنگ خودشان دارند و بقیه نام خود و یک ظاهر ثابت می‌گیرند.

{{demo}}

## نصب پکیج

```sh
npm install @spirket/cardface
```

این پکیج هیچ وابستگی دیگری ندارد.

## نمایش کارت

شماره را به `useBank` بدهید و بانک را به کارت:

```tsx
import { useState } from 'react'
import { Card, useBank } from '@spirket/cardface/react'
import '@spirket/cardface/style.css'

export function CardNumber() {
  const [number, setNumber] = useState('')
  const bank = useBank(number)
  return <>
    <Card number={number} bank={bank} locale="fa" />
    <input aria-label="شماره‌ی کارت" autoComplete="cc-number" inputMode="numeric"
      value={number} onChange={(e) => setNumber(e.target.value)} />
  </>
}
```
```vue
<script setup lang="ts">
import { ref } from 'vue'
import { Card, useBank } from '@spirket/cardface/vue'
import '@spirket/cardface/style.css'

const number = ref('')
const bank = useBank(number)
</script>

<template>
  <Card :number :bank locale="fa" />
  <input v-model="number" aria-label="شماره‌ی کارت" autocomplete="cc-number" inputmode="numeric" />
</template>
```
```js
import { createCard } from '@spirket/cardface'
import { loadBank } from '@spirket/cardface/banks'
import '@spirket/cardface/style.css'

const card = createCard('#card', { locale: 'fa' })
const input = document.querySelector('#number')

input.addEventListener('input', async () => {
  const number = input.value
  card.update({ number })
  const bank = await loadBank(number)
  if (input.value === number) card.update({ bank })
})
```

شماره به هیچ جا فرستاده نمی‌شود. فهرست بانک‌ها داخل پکیج است، برای هر دو رقم اول یک فایل، و مرورگر فقط فایلی را که کارت لازم دارد بارگذاری می‌کند.

## کارت به زبان کاربر

گزینه‌ی `locale` متن، جهت و رقم‌های کارت را عوض می‌کند. کاربر هم می‌تواند عدد را به هر خطی وارد کند، پس `۴۱۱۱` و `4111` یک شماره هستند.

```tsx
<Card number="4111111111111111" name="Marie Dupont" expiry="12/29" locale="fr" />
<Card number="6037991899731234" name="سارا محمدی" expiry="1408/06" locale="fa" />
```

متن کارت به ۳۷ زبان آماده است و با `text` می‌توانید هر کدام از کلمه‌ها را عوض کنید.

## نمایش کارت ذخیره‌شده

سرویس‌های پرداخت شماره را با رقم‌های پنهان به شما می‌دهند. آن را به همان شکل به کارت بدهید:

```tsx
<Card number="535522******1234" name="Alex Morgan" expiry="08/29" bank={bank} />
```

## پیش از استفاده

- از نام بانک فقط برای ظاهر کارت استفاده کنید، نه برای تصمیم درباره‌ی پرداخت. بازه‌ی شماره‌ها بین بانک‌ها جابه‌جا می‌شود و هیچ فهرست عمومی همه‌ی آن‌ها را ندارد.
- کارت‌ها با رنگ هر بانک طراحی شده‌اند و کپی کارت آن بانک نیستند. اگر لوگویی مجوز آزاد نداشته باشد، نام آن به صورت متن نوشته می‌شود.
- صفحه‌ای که شماره‌ی کامل کارت را نشان می‌دهد همچنان مشمول PCI DSS است. اگر از فیلدهای یک سرویس پرداخت استفاده می‌کنید، فقط شبکه و اطلاعاتی را که همان سرویس می‌دهد به کارت بدهید.

ساخت [کارت اختصاصی](docs:docs/#your-own-card) و [رندر در سرور](docs:docs/#server-rendering) هم در مستندات توضیح داده شده است.
