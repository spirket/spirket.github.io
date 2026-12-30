---
package: laravel-payamak
date: 2026-12-31
title: Laravel Payamak: when one SMS provider fails, the next one sends the code
lead: Send texts and login codes through 16 Iranian providers with one piece of code, and choose who takes over when the first one fails.
---
A login code that doesn't arrive locks a customer out. The reason may be an account that ran out of credit, a provider that is down, or a template that hasn't been approved. If your code talks to one provider directly, you can't do much about it on a Friday night.

Laravel Payamak puts one way of sending in front of 16 Iranian providers. Press the button to see what happens when the first one fails:

{{demo}}

## Send the first message

```php
composer require spirket/laravel-payamak
```
```go
go get github.com/spirket/laravel-payamak
```
```rust
cargo add laravel-payamak
```

In Go and Rust, [register the package](docs:install/) too. Then write the text:

```php
use Negahi\Payamak\Facades\Payamak;

$receipt = Payamak::to('09121234567')->send('سفارش شما ارسال شد.');
```
```go
import payamak "github.com/spirket/laravel-payamak"

receipt, err := payamak.To("09121234567").Send(r, "سفارش شما ارسال شد.")
```
```rust
let receipt = laravel_payamak::to("09121234567").send("سفارش شما ارسال شد.").await?;
```

This sends nothing yet. The default provider is `fake`, which writes the message to your log. You can build and test a whole login page before you have an account anywhere. When you are ready, set a real provider in `.env`:

```ini
PAYAMAK_PROVIDER=kavenegar
KAVENEGAR_API_KEY=your-key
KAVENEGAR_SENDER=2000500666
PAYAMAK_FAILOVER=smsir,melipayamak
```

The last line is the failover. Without it, only the first provider is used.

{{supports}}

## Send a login code

Providers approve the text of a login code in advance, and each has its own ID for it. You give the template one name of your own, [write each provider's ID](docs:templates/) in the settings, and use only that name in your code:

```php
Payamak::to($mobile)->template('login', ['code' => 4821]);
```
```go
_, err := payamak.To(mobile).Template(ctx, "login", payamak.Vars{"code": "4821"})
```
```rust
laravel_payamak::to(mobile).template("login", [("code", 4821)]).await?;
```

A template needs a version for each failover provider. A provider without one is skipped.

## When no answer comes back

A timeout is different from a refusal. The provider may have sent the message before the connection broke. If the package moved on, the customer could get the same text twice.

So failover continues only when it is clear that nothing was sent. After a lost answer, the package asks the provider about the message where that is possible, and otherwise stops with an error of its own type. For a login code, two copies are better than none, so you can allow duplicates for that message:

```php
Payamak::to($mobile)->allowDuplicates()->template('login', ['code' => 4821]);
```
```go
payamak.To(mobile).AllowDuplicates(true).Template(ctx, "login", payamak.Vars{"code": "4821"})
```
```rust
to(mobile).allow_duplicates(true).template("login", [("code", 4821)]).await?;
```

## Before you go live

The package doesn't limit how often someone can ask for a code. Add a rate limit to that route, or a stranger can spend your credit. The guide has an example in [Going to production](docs:live/).

Every failure has a code, such as `no_credit` or `invalid_key`. Send yourself an alert for these two, because failover hides them from your customers and also from you.
