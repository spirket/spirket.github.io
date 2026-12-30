---
package: laravel-jalali
date: 2026-12-31
title: Laravel Jalali: Persian dates without changing your database
lead: Users type and read Jalali dates, the database keeps Gregorian ones, and a query for a Persian month still uses the index.
---
A customer in Iran types 1405/10/05 into a form. Your database, your reports and every other service expect 2026-12-26. The code between them usually grows into accessors, mutators and date helpers that each model repeats.

Laravel Jalali puts that conversion in one place: the type of the field.

{{demo}}

## Install the package

```php
composer require spirket/laravel-jalali
```
```go
go get github.com/spirket/laravel-jalali
```
```rust
cargo add laravel-jalali
```

In PHP, Laravel finds the package by itself. In Go and Rust, you [register it](docs:install/) in your application.

## Give the field a Jalali type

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

The model now reads and writes Jalali dates. The columns stay ordinary `DATE` and `TIMESTAMP` columns, so another service can read them without this package, and you don't need to convert the rows you already have.

## Query a Persian month

Mehr 1405 doesn't start on the first day of a Gregorian month. A period turns it into a range on the column:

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

Because the query compares the column with two values, the database can use its index. The same works for a day, a week, a quarter and a year.

## Skip the holidays

The package has Iran's official holidays from 1403 to 1406. This helps when you promise a delivery date:

```php
// 16 Dey is a holiday, and 17 and 18 Dey are the weekend.
JalaliDate::of(1405, 10, 15)->addWorkingDays(1); // 1405-10-19
```
```go
// 16 Dey is a holiday, and 17 and 18 Dey are the weekend.
jalali.D(1405, 10, 15).AddWorkingDays(1) // 1405-10-19
```
```rust
// 16 Dey is a holiday, and 17 and 18 Dey are the weekend.
jalali!(1405/10/15).add_working_days(1); // 1405-10-19
```

Days off that are announced during the year aren't in the list. You can [add them yourself](docs:holidays/).

## What it refuses

A wrong date gives an error, and never becomes the day next to it. 1404 isn't a leap year, so `1404/12/30` is refused. A Gregorian date such as `2026-10-05` in a Jalali field is refused too.

If you already use morilog/jalali or Verta, the guide explains how to [move one model at a time](docs:migrate/).
