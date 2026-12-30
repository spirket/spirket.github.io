---
package: laravel-card-to-card
date: 2026-12-31
title: Laravel Card to Card: confirm a transfer from the bank’s own SMS
lead: The customer transfers money to the shop’s card, the bank texts the shop, and the order is confirmed without anyone comparing receipts.
---
Many small shops in Iran sell by card-to-card transfer. The customer sends a screenshot of the receipt, and someone opens the bank's app, looks for the amount and marks the order as paid. That takes minutes for each order, and a screenshot is easy to fake.

The bank already tells the shop about every deposit, in an SMS. Laravel Card to Card uses that message. The shop's own phone reports the deposit to your site, and the site finds its order.

## How an amount finds its order

An SMS doesn't say which order the money is for. So each payment gets an amount of its own: the package adds 1 to 999 tomans to the price, and gives that amount to no other payment for 15 minutes. Press the button to see it:

{{demo}}

The amount is never less than the price. The customer has 10 minutes to pay, and must transfer exactly what the page shows.

## Install the package

It is a gateway for [Laravel Pardakht](post:introducing-laravel-pardakht), so your payment code stays the same as for any bank.

```php
composer require spirket/laravel-card-to-card
```
```go
go get github.com/spirket/laravel-card-to-card
```
```rust
cargo add laravel-pardakht laravel-card-to-card
```

The package adds no table or route by itself. The guide shows how to [publish the migrations, add the routes and save your first card](docs:install/). Then start a payment with this gateway:

```php
$payment = Pardakht::start(new PaymentOrder(
    id: (string) Str::ulid(),
    amount: Money::toman(250_000),
    callbackUrl: route('payments.callback', $order),
    gateway: 'card-to-card',
));
```
```go
payment, err := pardakht.Start(r, pardakht.Order{
	ID:          rand.Text(),
	Amount:      pardakht.Toman(250_000),
	CallbackURL: back,
	Gateway:     "card-to-card",
})
```
```rust
let payment = laravel_pardakht::start(laravel_pardakht::Order {
    id: Uuid::now_v7().to_string(),
    amount: Money::toman(250_000),
    callback_url: route!(callback, order.id)?,
    gateway: "card-to-card".to_owned(),
    ..Default::default()
})
.await?;
```

The payment page is yours. One request returns the cards, the exact amount, the time left and the status, and you show them in your own design.

## Connect the shop's phone

On an Android phone, [install the app](docs:app/), run this command on your site, and scan the QR code that it prints:

```php
php artisan card-to-card:pair "Shop phone"
```
```go
laravel card-to-card:pair "Shop phone"
```
```rust
laravel card-to-card:pair "Shop phone"
```

An iPhone needs no app. An [automation in Shortcuts](docs:iphone/) sends the bank's messages to your site. If the iPhone is offline at that moment, the deposit doesn't reach your site, and you confirm it by hand. The Android app sends it later, when the phone is online again.

The money goes straight to the shop's account. No other server stands between the phone and your site.

## When a person must decide

An SMS can be forged, so the package also checks the balance in it. If the balance doesn't follow from the previous message, the deposit waits for the shop. A customer who rounds the amount causes the same: the deposit waits until someone picks its order.

If your accounting team must approve every deposit, set `confirm` to `application`. The phone then only reports, and your own panel [confirms or rejects](docs:decide/), with a record of who decided and when.

## Is it right for your shop?

It suits a shop that already sells by card-to-card transfer and has a phone that gets the bank's messages. While no phone is connected, the gateway takes no new payments, because nobody could see the deposit. A transfer to a Sheba number can take hours, so you confirm those by hand. If you sell all day at one price, more than about 300 orders a day, read [the settings](docs:settings/) first.
