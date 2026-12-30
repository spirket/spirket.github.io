---
package: laravel-pardakht
date: 2026-12-31
title: Laravel Pardakht: 32 Iranian gateways behind one kind of payment
lead: Banks, payment facilitators and credit services all speak differently. Your code can treat them the same, including the moment when an answer gets lost.
---
Adding one payment gateway is a day of work. Adding the second one shows how much of the first is in your code. The field names differ, one counts in rials and another in tomans, and the error codes have nothing in common.

Laravel Pardakht gives 24 gateways and 8 credit services the same order, the same payment and the same set of errors. To change the gateway, you change a setting.

{{demo}}

## Install the package

```php
composer require spirket/laravel-pardakht
```
```go
go get github.com/spirket/laravel-pardakht
```
```rust
cargo add laravel-pardakht
```

In PHP, a gateway is active when its settings are in `.env`. In Go and Rust, you also [register the gateways](docs:install/) you use. This example uses Zarinpal's sandbox:

```ini
ZARINPAL_MERCHANT_ID=your-merchant-id
ZARINPAL_SANDBOX=true
```

{{supports}}

## Send the customer to the gateway

Start the payment, save it with the order, and redirect:

```php
use Negahi\Pardakht\Facades\Pardakht;
use Negahi\Pardakht\Money;
use Negahi\Pardakht\Order as PaymentOrder;

$payment = Pardakht::start(new PaymentOrder(
    id: (string) Str::ulid(), // a new one for each try
    amount: Money::toman(250_000),
    callbackUrl: route('payments.callback', $order),
));
$order->update(['payment' => $payment]);

return Pardakht::redirect($payment);
```
```go
payment, err := pardakht.Start(r, pardakht.Order{
	ID:          rand.Text(), // a new one for each try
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
    id: Uuid::now_v7().to_string(), // a new one for each try
    amount: Money::toman(250_000),
    callback_url: route!(callback, order.id)?,
    ..Default::default()
})
.await?;
update!(order { payment: Some(Json(payment.clone())) }).await?;

Ok(redirect(&payment))
```

The amount always says its unit, so nobody has to guess whether 250,000 is in rials or tomans. The `payment` column is a JSON column on your own order.

## Verify when they come back

The money isn't yours until you verify the payment. Some gateways also need a settle step, and at the others it does nothing, so call both every time:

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

The package compares the callback with the payment you saved, and refuses one that belongs to another payment. The [full controller](docs:pay/) in the guide also has the text for the customer.

## The third result: unknown

Most payment code knows two results, paid and failed. There is a third one. The gateway takes the money, and its answer to your verify request never arrives.

If you call that failed, a customer who paid gets no order. The package gives the payment the status `unknown`. Tell the customer that you are checking, and run a job every few minutes that verifies the open payments again:

```php
$payment = Pardakht::verify($order->payment, null);
```
```go
payment, err := pardakht.Verify(ctx, order.Payment.V, nil)
```
```rust
let result = verify(&payment, None).await;
```

You can repeat this safely. After about an hour, let a person look at what is still unknown. The guide lists [the gateways that need the callback](docs:lost/) for this.

## Try it without a bank

The `fake` gateway pays at once, and can fail with any error code you choose. Set `PARDAKHT_FAKE=true` in PHP, or register it in Go and Rust. It doesn't work in production, so a forgotten setting can't give away your products.

Before you go live, make one small payment through each real gateway you turn on.
