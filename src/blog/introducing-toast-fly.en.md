---
package: toast-fly
date: 2026-12-31
title: Toast Fly: notifications that wait for an answer
lead: Show a message, follow a request from loading to done, ask before you publish, or offer Undo. The same calls work in React and Vue, from right to left too.
---
A toast looks like the smallest part of an interface: a box with a sentence that goes away. Then the design asks for a loading state that turns into success, an Undo button, a limit on how many show at once, and a Persian version that reads from the right.

Toast Fly covers those cases with one small API. React and Vue share the same core, so a message behaves the same in both.

{{demo}}

## Install the package

```sh
npm install @spirket/toast-fly
```

Put the provider around your application once, and import the stylesheet. You don't need Tailwind.

```tsx
import { ToastProvider } from '@spirket/toast-fly/react'
import '@spirket/toast-fly/dist/style.css'

export default function App() {
  return (
    <ToastProvider globalOption={{ direction: 'ltr', position: 'bottom-right' }}>
      <Editor />
    </ToastProvider>
  )
}
```
```vue
<script setup lang="ts">
import { ToastProvider } from '@spirket/toast-fly/vue'
import '@spirket/toast-fly/dist/style.css'
import Editor from './Editor.vue'
</script>

<template>
  <ToastProvider :global-option="{ direction: 'ltr', position: 'bottom-right' }">
    <Editor />
  </ToastProvider>
</template>
```

The default direction is right to left, so set `ltr` for an English application. The components inside the provider can now show a message:

```tsx
import { useToast } from '@spirket/toast-fly/react'

const toast = useToast()
toast.push({ title: 'Changes saved' })
```
```vue
import { useToast } from '@spirket/toast-fly/vue'

const toast = useToast()
toast.push({ title: 'Changes saved' })
```

From here on, the calls are the same in both frameworks.

## Follow a request

Pass a promise, and one message goes from loading to success or error. You still get the original result, or the original error:

```ts
const draft = await toast.promise(saveDraft(), {
  loading: 'Saving…',
  success: draft => 'Saved ' + draft.name,
  error: 'Could not save your draft',
})
```

## Ask before you act

`confirm` returns a promise of true or false. Only the confirm button gives true. Cancel, the close button and Escape give false:

```ts
const approved = await toast.confirm({
  title: 'Publish this draft?',
  confirmLabel: 'Publish draft',
  cancelLabel: 'Keep editing',
})
if (approved) await publishDraft()
```

There is a longer example in [Confirm before publishing](post:confirmation-toasts).

## Offer Undo

For something that can be reversed, act at once and let people change their mind:

```ts
toast.push({
  title: 'Message archived',
  dedupeKey: 'archive-' + id,
  undoLabel: 'Undo',
  onUndo: () => restore(id),
  duration: 8000,
})
```

The `dedupeKey` stops a double click from showing the message twice. The button runs your function once, and your function brings the data back.

## Where a toast is the wrong choice

A confirmation toast doesn't stop people from using the rest of the page. If a decision must come before anything else, such as deleting an account, use a modal dialog.

Don't put information that people need later in a message that disappears. A toast can stay open with `duration: 0`, but a page is a better home for a receipt.
