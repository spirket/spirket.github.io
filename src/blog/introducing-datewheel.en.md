---
package: datewheel
date: 2026-12-31
title: Datewheel: a date picker that shows Jalali and sends Gregorian
lead: One component for React and Vue, with a month grid or scrolling wheels, for a date, a time or a range.
---
Most date pickers know one calendar. For a Persian form you then need a second picker, or a conversion after every change, and that conversion is where a day gets lost. A date is read as midnight in one time zone, shown in another, and yesterday goes to your API.

Datewheel keeps three things apart: the calendar of the value you give it, the calendar it shows, and the calendar it returns. A date without a time never passes through the browser's midnight, so it can't move to another day.

{{demo}}

## Install the package

```sh
npm install @spirket/datewheel
```

## A Persian birthday field

The user sees Jalali dates with Persian digits. Your state holds `2025-03-21` before and after:

```tsx
import { useState } from 'react'
import { DateWheel } from '@spirket/datewheel/react'
import '@spirket/datewheel/style.css'

export function Birthday() {
  const [birthday, setBirthday] = useState('2025-03-21')
  return <DateWheel
    value={birthday}
    displayCalendar="persian"
    locale="fa-IR"
    displayFormat="yyyy/MM/dd"
    onChange={next => { if (typeof next === 'string') setBirthday(next) }}
  />
}
```
```vue
<script setup lang="ts">
import { ref } from 'vue'
import { DateWheel } from '@spirket/datewheel/vue'
import type { Value } from '@spirket/datewheel'
import '@spirket/datewheel/style.css'

const birthday = ref<Value>('2025-03-21')
</script>

<template>
  <DateWheel v-model="birthday" display-calendar="persian"
    locale="fa-IR" display-format="yyyy/MM/dd" />
</template>
```

The value changes only when the user confirms. Until then the selection is a draft, and Escape brings back the old one.

## A range on a calendar

Wheels are quick on a phone. To compare days, a month grid is easier. Change the mode and the variant, and the value becomes a pair of dates:

```tsx
<DateWheel mode="date-range" variant="calendar" onChange={setPeriod} />
```
```vue
<DateWheel v-model="period" mode="date-range" variant="calendar" />
```

You can block days, mark holidays and write a price under each day. A range that contains a blocked day can't be confirmed. In Vue, import `Options` from `/vue`:

```ts
import type { Options } from '@spirket/datewheel/react'

const settings = {
  variant: 'calendar',
  holidays: [{ date: '2026-05-01', title: 'Labour Day' }],
  disabledDates: ['2026-05-18', '2026-05-19'],
  renderDay: ({ weekend, disabled }) => disabled ? null : weekend ? '$95' : '$70',
} satisfies Options
```

## Convert a date without the picker

```ts
import { convertDate } from '@spirket/datewheel/core'

convertDate('2025-03-21', { from: 'gregory', to: 'persian' }) // 1404-01-01
```

The tests compare this conversion with the reference dates of [Laravel Jalali](post:introducing-laravel-jalali), so the browser and your server agree on Nowruz.

## Good to know

- If you use `v-model` or a controlled value, keep the calendar and format of the input and the output the same, as in the example above. Only what the user sees is different.
- The package has no list of holidays. You give it the ones of your country.
- If you only need inline wheels, import the smaller `lite` version.
- A date with a time can also have [separate time zones](docs:zones/) for input, display and output. For an hour that the clock change skips or repeats, the picker refuses the time until you choose a rule.
