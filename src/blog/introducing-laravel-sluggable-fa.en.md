---
package: laravel-sluggable-fa
date: 2026-12-31
title: Laravel Sluggable FA: one link for every Persian keyboard
lead: Two people can type the same Persian title with different characters. This package gives both of them the same slug.
---
Persian text on the web isn't uniform. One keyboard types the Persian ی and ک, another the Arabic ي and ك. Some writers use a half-space, and others a full one. On the screen the titles look the same. In a URL they become two different addresses, and one of them is a 404.

Laravel Sluggable FA cleans the text before it makes the slug, so the keyboard no longer matters. Type a title to see both styles:

{{demo}}

## Install the package

```php
composer require spirket/laravel-sluggable-fa
```
```go
go get github.com/spirket/laravel-sluggable-fa
```
```rust
cargo add laravel-sluggable-fa
```

## Add a slug to a model

Tell the model which column the slug comes from. The package makes it when the row is created:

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

A second post with the same title gets `-2`, and the next one `-3`. Add a unique index to the slug column as well. When two requests save the same title at the same moment, only the index can stop the second one.

## Find the page again

A visitor may type the link with an Arabic keyboard. The package cleans what they typed in the same way, and finds the row:

```php
$post = Post::findBySlug($text);
```
```go
post, err := slug.Find[Post](ctx, text)
```
```rust
let post = Post::slugs().find(&text).await?;
```

The slug doesn't change when you edit the title, so links that people have already shared keep working. You can [turn that off](docs:models/) for a model.

## Persian letters or Finglish?

Persian letters are easy to read in the browser. When someone copies the link into a message, though, some apps show it as a long string such as `%D8%B7`. If your links travel by SMS or chat, Finglish is the better choice.

Finglish has a limit too. Persian doesn't write its short vowels, so no program can spell every word correctly. The package knows about 250 common words and guesses the rest: راحت becomes `raht`. Add your brands and frequent words to [the word list](docs:finglish/) before you publish the first links.
