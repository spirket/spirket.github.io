---
package: cardface
date: 2026-12-31
title: Cardface: show the bank card behind a card number
lead: The card takes the colors, logo and layout of its bank while the user types. For React, Vue and plain JavaScript.
---
A card number is long, and people type it from a small piece of plastic. When the form shows the same card on the screen, they see at once that they took the right one from their wallet.

Cardface draws that card from the number. The first digits give the network, such as Visa or UnionPay, and the first six give the bank. The package knows 17,362 banks in 217 countries. 169 of them, such as Chase, Nubank and SBI, have a card in their own colors, and the others get their name and a steady look.

{{demo}}

## Install the package

```sh
npm install @spirket/cardface
```

It has no dependencies.

## Show the card

Give the number to `useBank`, and the bank to the card:

```tsx
import { useState } from 'react'
import { Card, useBank } from '@spirket/cardface/react'
import '@spirket/cardface/style.css'

export function CardNumber() {
  const [number, setNumber] = useState('')
  const bank = useBank(number)
  return <>
    <Card number={number} bank={bank} />
    <input aria-label="Card number" autoComplete="cc-number" inputMode="numeric"
      value={number} onChange={(e) => setNumber(e.target.value)} />
  </>
}
```
```vue
<script setup lang="ts">
import { ref } from 'vue'
import { Card, useBank } from '@spirket/cardface/vue'
import '@spirket/cardface/style.css'

const number = ref('')
const bank = useBank(number)
</script>

<template>
  <Card :number :bank />
  <input v-model="number" aria-label="Card number" autocomplete="cc-number" inputmode="numeric" />
</template>
```
```js
import { createCard } from '@spirket/cardface'
import { loadBank } from '@spirket/cardface/banks'
import '@spirket/cardface/style.css'

const card = createCard('#card')
const input = document.querySelector('#number')

input.addEventListener('input', async () => {
  const number = input.value
  card.update({ number })
  const bank = await loadBank(number)
  if (input.value === number) card.update({ bank })
})
```

The number isn't sent anywhere. The list of banks is in the package, in one file for each first two digits, and the browser loads only the file that the card needs.

## Write the card in the user's language

`locale` changes the words, the direction and the digits. The user can type in any script too, so `۴۱۱۱` and `4111` are the same number.

```tsx
<Card number="4111111111111111" name="Marie Dupont" expiry="12/29" locale="fr" />
<Card number="6037991899731234" name="سارا محمدی" expiry="1408/06" locale="fa" />
```

There are 37 languages, and `text` replaces any of the words with your own.

## Show a saved card

Payment services give you a number with hidden digits. Pass it as it is:

```tsx
<Card number="535522******1234" name="Alex Morgan" expiry="08/29" bank={bank} />
```

## Before you use it

- Use the bank for the look of the card, and not for a decision about a payment. Number ranges move between banks, and no public list has all of them.
- The cards are drawings in the colors of each bank, not copies of its card. When a logo has no open license, the card shows the name in text.
- A page that shows a whole card number is still in the scope of PCI DSS. With the fields of a payment service, pass only the network and what the service gives you.

The documentation also covers [your own card](docs:docs/#your-own-card) and [server rendering](docs:docs/#server-rendering).
