---
package: toast-fly
date: 2026-12-31
title: معرفی Toast Fly؛ اعلانی که منتظر پاسخ کاربر می‌ماند
lead: پیام نشان دهید، یک درخواست را از شروع تا پایان دنبال کنید، پیش از انتشار بپرسید یا امکان بازگردانی بدهید. کد آن در React و Vue یکسان است و از راست به چپ هم کار می‌کند.
---
اعلان در نگاه اول کوچک‌ترین بخش رابط کاربری است: کادری با یک جمله که بعد از چند ثانیه می‌رود. بعد طراح می‌خواهد پیام بارگذاری به پیام موفقیت تبدیل شود، دکمه‌ی بازگردانی داشته باشد، تعداد پیام‌های هم‌زمان محدود باشد و نسخه‌ی فارسی هم راست‌چین نمایش داده شود.

پکیج Toast Fly برای همه‌ی این حالت‌ها یک API کوچک دارد. هسته‌ی React و Vue مشترک است، پس پیام‌ها در هر دو یکسان رفتار می‌کنند.

{{demo}}

## نصب پکیج

```sh
npm install @spirket/toast-fly
```

کامپوننت provider را یک بار دور برنامه بگذارید و فایل استایل را وارد کنید. به Tailwind نیازی نیست.

```tsx
import { ToastProvider } from '@spirket/toast-fly/react'
import '@spirket/toast-fly/dist/style.css'

export default function App() {
  return (
    <ToastProvider globalOption={{ direction: 'rtl', position: 'bottom-right' }}>
      <Editor />
    </ToastProvider>
  )
}
```
```vue
<script setup lang="ts">
import { ToastProvider } from '@spirket/toast-fly/vue'
import '@spirket/toast-fly/dist/style.css'
import Editor from './Editor.vue'
</script>

<template>
  <ToastProvider :global-option="{ direction: 'rtl', position: 'bottom-right' }">
    <Editor />
  </ToastProvider>
</template>
```

جهت پیش‌فرض راست‌به‌چپ است و برای برنامه‌ی انگلیسی باید `ltr` بگذارید. حالا کامپوننت‌های داخل provider می‌توانند پیام نشان دهند:

```tsx
import { useToast } from '@spirket/toast-fly/react'

const toast = useToast()
toast.push({ title: 'تغییرات ذخیره شد' })
```
```vue
import { useToast } from '@spirket/toast-fly/vue'

const toast = useToast()
toast.push({ title: 'تغییرات ذخیره شد' })
```

از اینجا به بعد، کد هر دو فریم‌ورک یکی است.

## دنبال کردن یک درخواست

یک Promise بدهید تا همان پیام از حالت بارگذاری به موفق یا ناموفق برسد. نتیجه یا خطای اصلی هم به کد شما برمی‌گردد:

```ts
const draft = await toast.promise(saveDraft(), {
  loading: 'در حال ذخیره…',
  success: draft => draft.name + ' ذخیره شد',
  error: 'پیش‌نویس ذخیره نشد',
})
```

## پرسیدن پیش از انجام کار

متد `confirm` یک Promise با مقدار true یا false برمی‌گرداند. فقط دکمه‌ی تایید true می‌دهد. انصراف، دکمه‌ی بستن و کلید Escape مقدار false می‌دهند:

```ts
const approved = await toast.confirm({
  title: 'این پیش‌نویس منتشر شود؟',
  confirmLabel: 'انتشار پیش‌نویس',
  cancelLabel: 'ادامه‌ی ویرایش',
})
if (approved) await publishDraft()
```

مثال کامل‌تری در نوشته‌ی [تأیید انتشار در React و Vue](post:confirmation-toasts) هست.

## امکان بازگردانی

کاری را که برگشت‌پذیر است همان لحظه انجام دهید و به کاربر فرصت بدهید نظرش را عوض کند:

```ts
toast.push({
  title: 'پیام بایگانی شد',
  dedupeKey: 'archive-' + id,
  undoLabel: 'بازگردانی',
  onUndo: () => restore(id),
  duration: 8000,
})
```

با `dedupeKey`، دو بار کلیک کردن دو پیام نشان نمی‌دهد. دکمه تابع شما را یک بار اجرا می‌کند و برگرداندن داده با همان تابع است.

## کجا اعلان انتخاب مناسبی نیست

پرسش تایید جلوی کار کردن با بقیه‌ی صفحه را نمی‌گیرد. اگر کاربر باید پیش از هر کار دیگری تصمیم بگیرد، مثلاً برای حذف حساب، از پنجره‌ی مودال استفاده کنید.

اطلاعاتی را که کاربر بعداً لازم دارد در پیامی که ناپدید می‌شود نگذارید. با `duration: 0` پیام باز می‌ماند، ولی جای رسید خرید در یک صفحه است.
