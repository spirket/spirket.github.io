---
package: laravel-sluggable-fa
date: 2026-12-31
title: معرفی Laravel Sluggable FA؛ یک لینک برای همه‌ی کیبوردها
lead: دو نفر ممکن است یک عنوان فارسی را با نویسه‌های متفاوت تایپ کنند. این پکیج برای هر دو یک اسلاگ می‌سازد.
---
متن فارسی در وب یکدست نیست. یک کیبورد «ی» و «ک» فارسی می‌نویسد و دیگری «ي» و «ك» عربی. یکی نیم‌فاصله می‌گذارد و دیگری فاصله‌ی کامل. این عنوان‌ها در صفحه یکسان دیده می‌شوند، ولی در URL دو آدرس متفاوت می‌سازند و یکی از آن‌ها به صفحه‌ی ۴۰۴ می‌رسد.

پکیج Laravel Sluggable FA پیش از ساختن اسلاگ، متن را یکدست می‌کند تا نوع کیبورد دیگر اهمیتی نداشته باشد. یک عنوان بنویسید تا هر دو سبک را ببینید:

{{demo}}

## نصب پکیج

```php
composer require spirket/laravel-sluggable-fa
```
```go
go get github.com/spirket/laravel-sluggable-fa
```
```rust
cargo add laravel-sluggable-fa
```

## اسلاگ برای مدل

مشخص کنید اسلاگ از کدام ستون ساخته شود. پکیج آن را هنگام ایجاد ردیف می‌سازد:

```php
use Illuminate\Database\Eloquent\Model;
use Negahi\Sluggable\HasSlug;
use Negahi\Sluggable\SlugOptions;

class Post extends Model
{
    use HasSlug;

    public function slugOptions(): SlugOptions
    {
        return new SlugOptions(from: 'title');
    }
}
```
```go
import slug "github.com/spirket/laravel-sluggable-fa"

type Post struct {
	ID    int64  `json:"id"`
	Title string `json:"title"`
	Slug  string `json:"slug"`
}

func (Post) SlugOptions() slug.Options { return slug.Options{From: []string{"title"}} }

func (p *Post) Creating(ctx context.Context) error { return slug.Creating(ctx, p) }

func (p *Post) Updating(ctx context.Context, values db.Values) error {
	return slug.Updating(ctx, p, values)
}
```
```rust
use laravel::model::{Changes, Draft, Hooks, model};
use laravel_sluggable_fa::SlugOptions;

#[model(hooks)]
pub struct Post {
    pub id: i64,
    pub title: String,
    pub slug: String,
}

impl Post {
    pub fn slugs() -> SlugOptions<Self, String> {
        SlugOptions::new(Self::slug).from(Self::title)
    }
}

impl Hooks for Post {
    async fn creating(post: &mut Draft<Self>) -> laravel::Result<()> {
        Self::slugs().creating(post).await
    }

    async fn updating(&mut self, changes: &Changes<Self>) -> laravel::Result<()> {
        Self::slugs().updating(self, changes).await
    }
}
```

اسلاگ نوشته‌ی دوم با همان عنوان `-2` می‌گیرد و نوشته‌ی بعدی `-3`. برای ستون اسلاگ ایندکس یکتا هم بگذارید. اگر دو درخواست هم‌زمان یک عنوان را ذخیره کنند، فقط ایندکس می‌تواند جلوی دومی را بگیرد.

## پیدا کردن صفحه

شاید بازدیدکننده لینک را با کیبورد عربی تایپ کند. پکیج متن او را هم به همان روش یکدست می‌کند و ردیف را پیدا می‌کند:

```php
$post = Post::findBySlug($text);
```
```go
post, err := slug.Find[Post](ctx, text)
```
```rust
let post = Post::slugs().find(&text).await?;
```

با ویرایش عنوان، اسلاگ تغییر نمی‌کند. بنابراین لینک‌هایی که کاربران به اشتراک گذاشته‌اند از کار نمی‌افتند. اگر برای یک مدل رفتار دیگری می‌خواهید، [آن را تغییر دهید](docs:models/).

## حروف فارسی یا فینگلیش؟

لینک فارسی در مرورگر خوانا است. اما وقتی کسی آن را در پیام کپی می‌کند، بعضی برنامه‌ها به جای حروف، رشته‌ای طولانی مانند `%D8%B7` نشان می‌دهند. اگر لینک‌های شما بیشتر با پیامک و پیام‌رسان فرستاده می‌شوند، فینگلیش انتخاب بهتری است.

فینگلیش هم محدودیت دارد. در فارسی مصوت‌های کوتاه نوشته نمی‌شوند و هیچ برنامه‌ای نمی‌تواند همه‌ی کلمه‌ها را درست بنویسد. پکیج حدود ۲۵۰ کلمه‌ی پرکاربرد را می‌شناسد و بقیه را حدس می‌زند. برای نمونه، «راحت» به `raht` تبدیل می‌شود. پیش از انتشار اولین لینک‌ها، نام برندها و کلمه‌های پرتکرار خود را به [فهرست کلمه‌ها](docs:finglish/) اضافه کنید.
