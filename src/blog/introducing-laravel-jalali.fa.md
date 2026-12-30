---
package: laravel-jalali
date: 2026-12-31
title: معرفی Laravel Jalali؛ تاریخ شمسی بدون تغییر دیتابیس
lead: کاربر تاریخ شمسی می‌نویسد و می‌خواند، دیتابیس تاریخ میلادی نگه می‌دارد و کوئری ماه شمسی همچنان از ایندکس استفاده می‌کند.
---
مشتری در فرم می‌نویسد ۱۴۰۵/۱۰/۰۵. دیتابیس، گزارش‌ها و سرویس‌های دیگر شما منتظر `2026-12-26` هستند. کدی که این دو را به هم تبدیل می‌کند معمولاً به accessor و mutator و تابع‌های کمکی می‌رسد که در هر مدل تکرار می‌شوند.

در پکیج Laravel Jalali این تبدیل فقط یک جا انجام می‌شود: در نوع فیلد.

{{demo}}

## نصب پکیج

```php
composer require spirket/laravel-jalali
```
```go
go get github.com/spirket/laravel-jalali
```
```rust
cargo add laravel-jalali
```

در PHP، لاراول خودش پکیج را پیدا می‌کند. در Go و Rust باید آن را در برنامه‌ی خود [ثبت کنید](docs:install/).

## نوع شمسی برای فیلد

```php
use Illuminate\Database\Eloquent\Model;
use Negahi\Jalali\JalaliDate;
use Negahi\Jalali\JalaliDateTime;

class User extends Model
{
    protected $fillable = ['name', 'birthday', 'paid_at'];

    protected $casts = [
        'birthday' => JalaliDate::class,    // DATE
        'paid_at' => JalaliDateTime::class, // TIMESTAMP
    ];
}
```
```go
type User struct {
	model.Model

	ID       int64           `json:"id"`
	Name     string          `json:"name"`
	Birthday *jalali.Date    `json:"birthday"` // DATE
	PaidAt   jalali.DateTime `json:"paid_at"`  // TIMESTAMP
}
```
```rust
use laravel::model::model;
use laravel_jalali::{JalaliDate, JalaliDateTime};

#[model]
pub struct User {
    pub id: i64,
    pub name: String,
    pub birthday: Option<JalaliDate>, // DATE
    pub paid_at: JalaliDateTime,      // TIMESTAMP
}
```

از این به بعد مدل با تاریخ شمسی کار می‌کند. ستون‌ها همان `DATE` و `TIMESTAMP` معمولی می‌مانند، بنابراین سرویس‌های دیگر بدون این پکیج هم آن‌ها را می‌خوانند و لازم نیست داده‌های فعلی را تبدیل کنید.

## کوئری روی ماه شمسی

مهر ۱۴۰۵ با اول هیچ ماه میلادی شروع نمی‌شود. پکیج این ماه را به یک بازه روی همان ستون تبدیل می‌کند:

```php
use Negahi\Jalali\Period;

$mehr = Period::month(1405, 7);

$orders = Order::query()->tap($mehr->within('created_at'))->get();
```
```go
mehr := jalali.MonthPeriod(1405, 7)

orders, err := model.Query[Order]().
	Scope(jalali.Within[Order]("created_at", mehr)).
	Get(ctx)
```
```rust
use laravel_jalali::Period;

let mehr = Period::month(1405, 7);

let orders = Order::query()
    .filter(mehr.within(Order::created_at))
    .get()
    .await?;
```

کوئری فقط ستون را با دو مقدار مقایسه می‌کند، پس دیتابیس می‌تواند از ایندکس آن استفاده کند. برای روز، هفته، فصل و سال هم روش کار همین است.

## محاسبه‌ی روزهای کاری

تعطیلات رسمی ایران از ۱۴۰۳ تا ۱۴۰۶ در پکیج هست. این اطلاعات وقتی به کار می‌آید که می‌خواهید تاریخ تحویل را به مشتری اعلام کنید:

```php
// ۱۶ دی تعطیل رسمی است و ۱۷ و ۱۸ دی آخر هفته.
JalaliDate::of(1405, 10, 15)->addWorkingDays(1); // 1405-10-19
```
```go
// ۱۶ دی تعطیل رسمی است و ۱۷ و ۱۸ دی آخر هفته.
jalali.D(1405, 10, 15).AddWorkingDays(1) // 1405-10-19
```
```rust
// ۱۶ دی تعطیل رسمی است و ۱۷ و ۱۸ دی آخر هفته.
jalali!(1405/10/15).add_working_days(1); // 1405-10-19
```

تعطیلی‌هایی که در طول سال اعلام می‌شوند در فهرست نیستند. می‌توانید آن‌ها را [خودتان اضافه کنید](docs:holidays/).

## تاریخ نامعتبر

تاریخ اشتباه خطا می‌دهد و هیچ‌وقت به روز کناری تبدیل نمی‌شود. سال ۱۴۰۴ کبیسه نیست، پس `1404/12/30` پذیرفته نمی‌شود. تاریخ میلادی مانند `2026-10-05` هم در فیلد شمسی خطا می‌دهد.

اگر الان از morilog/jalali یا Verta استفاده می‌کنید، در راهنما توضیح داده‌ایم که چطور [مدل‌ها را یکی‌یکی منتقل کنید](docs:migrate/).
