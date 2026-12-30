---
package: laravel-pardakht
date: 2026-12-31
title: معرفی Laravel Pardakht؛ ۳۲ درگاه و سرویس اعتباری با یک نوع پرداخت
lead: زبان بانک‌ها، پرداخت‌یارها و سرویس‌های اعتباری با هم فرق دارد. کد شما می‌تواند با همه یکسان رفتار کند، حتی وقتی پاسخ درگاه نمی‌رسد.
---
اضافه کردن اولین درگاه پرداخت یک روز کار دارد. وقتی سراغ درگاه دوم می‌روید، تازه می‌بینید چقدر از درگاه اول در کد شما مانده است. نام فیلدها فرق دارد، یکی با ریال کار می‌کند و دیگری با تومان، و کدهای خطا هیچ شباهتی به هم ندارند.

پکیج Laravel Pardakht برای ۲۴ درگاه و ۸ سرویس اعتباری یک نوع سفارش، یک نوع پرداخت و یک مجموعه خطا دارد. برای عوض کردن درگاه، فقط تنظیمات را عوض می‌کنید.

{{demo}}

## نصب پکیج

```php
composer require spirket/laravel-pardakht
```
```go
go get github.com/spirket/laravel-pardakht
```
```rust
cargo add laravel-pardakht
```

در PHP، هر درگاهی که تنظیماتش در `.env` باشد فعال است. در Go و Rust باید درگاه‌ها را [ثبت هم بکنید](docs:install/). در این مثال از محیط آزمایشی زرین‌پال استفاده می‌کنیم:

```ini
ZARINPAL_MERCHANT_ID=your-merchant-id
ZARINPAL_SANDBOX=true
```

{{supports}}

## انتقال مشتری به درگاه

پرداخت را شروع کنید، آن را کنار سفارش ذخیره کنید و مشتری را به درگاه بفرستید:

```php
use Negahi\Pardakht\Facades\Pardakht;
use Negahi\Pardakht\Money;
use Negahi\Pardakht\Order as PaymentOrder;

$payment = Pardakht::start(new PaymentOrder(
    id: (string) Str::ulid(), // برای هر تلاش یک شناسه‌ی تازه
    amount: Money::toman(250_000),
    callbackUrl: route('payments.callback', $order),
));
$order->update(['payment' => $payment]);

return Pardakht::redirect($payment);
```
```go
payment, err := pardakht.Start(r, pardakht.Order{
	ID:          rand.Text(), // برای هر تلاش یک شناسه‌ی تازه
	Amount:      pardakht.Toman(250_000),
	CallbackURL: back,
})
if err != nil {
	return web.Fail(err)
}
if err := model.Update(r, &order, db.Values{"payment": payment}); err != nil {
	return web.Fail(err)
}

return pardakht.Redirect(payment)
```
```rust
let payment = laravel_pardakht::start(laravel_pardakht::Order {
    id: Uuid::now_v7().to_string(), // برای هر تلاش یک شناسه‌ی تازه
    amount: Money::toman(250_000),
    callback_url: route!(callback, order.id)?,
    ..Default::default()
})
.await?;
update!(order { payment: Some(Json(payment.clone())) }).await?;

Ok(redirect(&payment))
```

واحد مبلغ همیشه در کد نوشته می‌شود، پس کسی مجبور نیست حدس بزند ۲۵۰٬۰۰۰ به ریال است یا تومان. ستون `payment` یک ستون JSON در جدول سفارش خود شماست.

## تایید پرداخت پس از بازگشت

تا پرداخت را تایید نکنید، پول به شما نمی‌رسد. بعضی درگاه‌ها مرحله‌ی تسویه هم دارند و در بقیه این مرحله اثری ندارد، بنابراین همیشه هر دو را فراخوانی کنید:

```php
$payment = $order->payment;
try {
    $payment = Pardakht::verify($payment, $request);
    $payment = Pardakht::settle($payment);
} catch (PaymentException $e) {
    $payment = $e->payment ?? $payment;
}
$order->update(['payment' => $payment]);
```
```go
payment, failed := pardakht.Verify(r, order.Payment.V, pardakht.Callback(r))
if failed == nil {
	payment, failed = pardakht.Settle(r, payment)
}
if err := model.Update(r, &order, db.Values{"payment": payment}); err != nil {
	return web.Fail(err)
}
```
```rust
let started = order.payment.as_deref().cloned().unwrap_or_default();
let mut result = verify(&started, Callback::from(&request)).await;
if let Ok(payment) = &result {
    result = settle(payment).await;
}
let payment = match result {
    Ok(payment) => payment,
    Err(error) => error.payment.map_or(started, |payment| *payment),
};
update!(order { payment: Some(Json(payment.clone())) }).await?;
```

پکیج callback را با پرداختی که ذخیره کرده‌اید مقایسه می‌کند و callback یک پرداخت دیگر را نمی‌پذیرد. [کنترلر کامل](docs:pay/)، همراه با پیام مناسب برای مشتری، در راهنما هست.

## نتیجه‌ی سوم: نامشخص

بیشتر کدهای پرداخت دو نتیجه دارند: موفق و ناموفق. حالت سومی هم هست. درگاه پول را می‌گیرد، ولی پاسخ درخواست تایید به شما نمی‌رسد.

اگر این حالت را ناموفق حساب کنید، مشتری پول داده و سفارشی نگرفته است. پکیج وضعیت این پرداخت را `unknown` می‌گذارد. به مشتری بگویید پرداخت در حال بررسی است و هر چند دقیقه یک job اجرا کنید که پرداخت‌های باز را دوباره تایید کند:

```php
$payment = Pardakht::verify($order->payment, null);
```
```go
payment, err := pardakht.Verify(ctx, order.Payment.V, nil)
```
```rust
let result = verify(&payment, None).await;
```

تکرار این کار خطری ندارد. اگر بعد از حدود یک ساعت هنوز پرداختی نامشخص بود، بررسی آن را به یک نفر بسپارید. فهرست [درگاه‌هایی که برای این کار به callback نیاز دارند](docs:lost/) در راهنما هست.

## امتحان بدون بانک

درگاه `fake` پرداخت را بلافاصله انجام می‌دهد و می‌تواند با هر کد خطایی که انتخاب کنید ناموفق شود. در PHP مقدار `PARDAKHT_FAKE=true` را بگذارید و در Go و Rust این درگاه را ثبت کنید. درگاه آزمایشی در محیط واقعی کار نمی‌کند، پس اگر فراموش کنید آن را خاموش کنید، کالایی رایگان از دست نمی‌رود.

پیش از شروع فروش، با هر درگاه واقعی که فعال می‌کنید یک پرداخت کوچک انجام دهید.
