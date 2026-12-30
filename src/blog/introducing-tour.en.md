---
package: tour
date: 2026-12-31
title: Tour: teach a feature by letting people use it
lead: Guide a new user through your interface, and move on when they press the real button. For React, Vue and plain JavaScript.
---
Most product tours are a row of boxes with a Next button. People press Next five times to make them go away, and at the end they have used nothing.

In Tour, a step can wait for the real action. It lights up the Save button, and the tour continues when the user presses Save. Your application gets that click as well, so the place is really saved.

{{demo}}

## Install the package

```sh
npm install @spirket/tour
```

It has no dependencies, and each entry is under 3.5 KB after gzip, without the framework and CSS.

## Write the steps

The steps are plain data, and the same file works in every framework:

```ts
// guide.ts
import type { TourOptions } from '@spirket/tour'
import '@spirket/tour/style.css'

export const guide: TourOptions = {
  storageKey: 'onboarding-v1',
  steps: [
    { title: 'Welcome', body: 'Let’s save your first place.' },
    { target: '#save', title: 'Save a place', advanceOnClick: true, side: 'top' },
  ],
}
```

The first step has no target, so it appears in the middle of the page with a Next button. The second one has `advanceOnClick`, so it waits for a click on `#save`.

## Start it

```tsx
import { useTour } from '@spirket/tour/react'
import { guide } from './guide'

export function Guide() {
  const tour = useTour(guide)
  return <>
    <button onClick={() => tour.start()}>Start tour</button>
    <button id="save">Save</button>
  </>
}
```
```vue
<script setup lang="ts">
import { useTour } from '@spirket/tour/vue'
import { guide } from './guide'
const tour = useTour(guide)
</script>

<template>
  <button @click="tour.start()">Start tour</button>
  <button id="save">Save</button>
</template>
```
```js
import { createTour } from '@spirket/tour'
import { guide } from './guide'

const tour = createTour(guide)
document.querySelector('#help').onclick = () => tour.start()
```

With a `storageKey`, the browser remembers the step. If someone closes the tour and comes back, `tour.resume()` continues from the same place. After they finish it, `resume()` does nothing, so you can call it on every visit.

## Wait for something that loads

A step may point to a panel that isn't on the page yet. Open it in `before`, and the tour waits for the target:

```ts
{
  title: 'Your team',
  target: () => document.querySelector('#members'),
  before: async (signal) => { await loadMembers(signal) },
}
```

The tour waits two seconds for the target after that, or as long as you set in `waitMs`. If the target never appears, the tour ends and tells you why in `onEnd`. A user isn't left in front of a dark page.

## Write a tour that people finish

- Start with one task, such as saving the first place, and leave the rest of the interface for later.
- Use `advanceOnClick` on a button or a link, so that keyboard users can do the step too.
- Let people start the tour from a Help button, and not only on the first visit.
- Change the `storageKey` when you change the steps. Otherwise a saved step number can point to the wrong place.

For a Persian interface, set `dir` to `rtl` and [write your own labels](docs:customization/). The arrow keys then follow the direction of the text.
