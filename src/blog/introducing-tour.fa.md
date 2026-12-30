---
package: tour
date: 2026-12-31
title: معرفی Tour؛ آموزش یک امکان با استفاده‌ی واقعی از آن
lead: کاربر تازه را در برنامه‌ی خود راهنمایی کنید و وقتی خود دکمه را زد، به قدم بعد بروید. برای React، Vue و جاوااسکریپت خالص.
---
بیشتر تورهای راهنما چند کادر پشت سر هم با دکمه‌ی «بعدی» هستند. کاربر پنج بار «بعدی» را می‌زند تا از دستشان خلاص شود و در پایان با هیچ بخشی کار نکرده است.

در پکیج Tour، هر قدم می‌تواند منتظر کار واقعی بماند. نور روی دکمه‌ی ذخیره می‌افتد و وقتی کاربر آن را زد، تور ادامه پیدا می‌کند. کلیک به برنامه‌ی شما هم می‌رسد، پس مکان واقعاً ذخیره می‌شود.

{{demo}}

## نصب پکیج

```sh
npm install @spirket/tour
```

این پکیج وابستگی ندارد و حجم هر ورودی آن بعد از gzip، بدون فریم‌ورک و CSS، کمتر از 3.5 KB است.

## نوشتن قدم‌ها

قدم‌ها داده‌ی ساده هستند و همین فایل در همه‌ی فریم‌ورک‌ها کار می‌کند:

```ts
// guide.ts
import type { TourOptions } from '@spirket/tour'
import '@spirket/tour/style.css'

export const guide: TourOptions = {
  dir: 'rtl',
  storageKey: 'onboarding-v1',
  labels: { next: 'بعدی', back: 'قبلی', skip: 'رد کردن', finish: 'پایان', close: 'بستن', interact: 'برای ادامه، بخش مشخص‌شده را بزنید.' },
  steps: [
    { title: 'خوش آمدید', body: 'اولین مکان خود را ذخیره کنید.' },
    { target: '#save', title: 'ذخیره‌ی مکان', advanceOnClick: true, side: 'top' },
  ],
}
```

قدم اول target ندارد، پس با دکمه‌ی «بعدی» وسط صفحه نمایش داده می‌شود. قدم دوم `advanceOnClick` دارد و منتظر کلیک روی `#save` می‌ماند.

## شروع تور

```tsx
import { useTour } from '@spirket/tour/react'
import { guide } from './guide'

export function Guide() {
  const tour = useTour(guide)
  return <>
    <button onClick={() => tour.start()}>شروع راهنما</button>
    <button id="save">ذخیره</button>
  </>
}
```
```vue
<script setup lang="ts">
import { useTour } from '@spirket/tour/vue'
import { guide } from './guide'
const tour = useTour(guide)
</script>

<template>
  <button @click="tour.start()">شروع راهنما</button>
  <button id="save">ذخیره</button>
</template>
```
```js
import { createTour } from '@spirket/tour'
import { guide } from './guide'

const tour = createTour(guide)
document.querySelector('#help').onclick = () => tour.start()
```

اگر `storageKey` داشته باشید، مرورگر قدم فعلی را نگه می‌دارد. وقتی کاربر تور را ببندد و بعداً برگردد، `tour.resume()` از همان قدم ادامه می‌دهد. بعد از کامل شدن تور، `resume()` کاری نمی‌کند، پس می‌توانید آن را در هر بازدید صدا بزنید.

## انتظار برای بخشی که بارگذاری می‌شود

شاید المان یک قدم هنوز در صفحه نباشد. آن را در `before` آماده کنید تا تور منتظرش بماند:

```ts
{
  title: 'تیم شما',
  target: () => document.querySelector('#members'),
  before: async (signal) => { await loadMembers(signal) },
}
```

پس از آن، تور دو ثانیه یا به اندازه‌ی `waitMs` منتظر المان می‌ماند. اگر المان پیدا نشود، تور تمام می‌شود و دلیل آن را در `onEnd` به شما می‌دهد. کاربر جلوی یک صفحه‌ی تاریک نمی‌ماند.

## توری که کاربر تا آخر برود

- با یک کار شروع کنید، مثلاً ذخیره‌ی اولین مکان، و بقیه‌ی برنامه را برای بعد بگذارید.
- مقدار `advanceOnClick` را روی دکمه یا لینک بگذارید تا کاربری که با صفحه‌کلید کار می‌کند هم بتواند آن قدم را انجام دهد.
- تور را فقط در اولین بازدید نشان ندهید. یک دکمه‌ی راهنما بگذارید تا کاربر هر وقت خواست آن را شروع کند.
- وقتی قدم‌ها را عوض می‌کنید، `storageKey` را هم عوض کنید. وگرنه شماره‌ی قدم ذخیره‌شده ممکن است به جای اشتباهی برود.

رنگ‌ها و متن دکمه‌ها را هم می‌توانید [با ظاهر برنامه‌ی خود هماهنگ کنید](docs:customization/). با `dir: 'rtl'` کلیدهای جهت‌دار از جهت متن فارسی پیروی می‌کنند.
