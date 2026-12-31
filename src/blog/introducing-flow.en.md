---
package: flow
date: 2026-12-31
title: Flow: turn a process or a team into a diagram
lead: Give it a list of nodes and edges, or a list of people, and get a diagram to move around in. For React, Vue and plain JavaScript.
---
A diagram that someone drew by hand is right on the day it is drawn. Then a step of the process changes, or a new person joins the team, and the picture in the documentation is out of date.

Flow draws the diagram from data. When the data changes, the diagram changes with it, and nobody has to move a box.

{{demo}}

## Install the package

```sh
npm install @spirket/flow
```

It has no dependencies, and each entry is under 5 KB after gzip, without the framework.

## Draw a process

A node has an ID and a label, and an edge says which node comes after which. The `type` gives the card its shape:

```tsx
'use client'
import { Flow, type Edge, type FlowNode } from '@spirket/flow/react'
import '@spirket/flow/style.css'

const nodes: FlowNode[] = [
  { id: 1, type: 'start', label: 'Open a request' },
  { id: 2, type: 'decision', label: 'Approved?' },
  { id: 3, type: 'document', label: 'Send for review' },
  { id: 4, type: 'end', label: 'Ship the change' },
]
const edges: Edge[] = [
  { from: 1, to: 2 },
  { from: 2, to: 3, label: 'No' },
  { from: 2, to: 4, label: 'Yes' },
  { from: 3, to: 2 },
]

export default function Approval() {
  return <Flow nodes={nodes} edges={edges} minimap searchable />
}
```
```vue
<script setup lang="ts">
import { Flow, type Edge, type FlowNode } from '@spirket/flow/vue'
import '@spirket/flow/style.css'

const nodes: FlowNode[] = [
  { id: 1, type: 'start', label: 'Open a request' },
  { id: 2, type: 'decision', label: 'Approved?' },
  { id: 3, type: 'document', label: 'Send for review' },
  { id: 4, type: 'end', label: 'Ship the change' },
]
const edges: Edge[] = [
  { from: 1, to: 2 },
  { from: 2, to: 3, label: 'No' },
  { from: 2, to: 4, label: 'Yes' },
  { from: 3, to: 2 },
]
</script>

<template>
  <Flow :nodes="nodes" :edges="edges" :minimap="true" :searchable="true" />
</template>
```

You don't write any coordinates. The last edge goes back to the decision, and Flow takes that line around the side.

## Show the people of a company

An organization chart needs only one list, where each person has the ID of their manager:

```tsx
import { OrgChart, type Person } from '@spirket/flow/react'

const team: Person[] = [
  { id: 1, name: 'Nora Park', role: 'Director' },
  { id: 2, name: 'Jules Chen', role: 'Product', parentId: 1 },
  { id: 3, name: 'Maya Lee', role: 'Engineering', parentId: 1 },
  { id: 4, name: 'Ari Hill', role: 'Designer', parentId: 2 },
]

export const Team = () => <OrgChart data={team} />
```

This is the shape that a table of employees usually has, so you can often pass it on as it is. Select a manager to fold everyone under them.

## Walk through it step by step

A large process is hard to read all at once. Give `story` the order of the nodes, and the reader goes through them with Back and Next:

```tsx
<Flow nodes={nodes} edges={edges} story={[1, 2, 3, 2, 4]} />
```

This story goes to review once and comes back, because the ID 2 is in the list twice. The lines that were passed are highlighted.

## When to choose something else

Flow shows diagrams, and doesn't edit them. People can't drag a card or draw a line. If you are building an editor, choose a library made for that.

It also places the cards row by row, and lines that go back or skip a row run along the side. A process with tens of such lines gets crowded, so split it into smaller diagrams.

For a right-to-left diagram, set `dir` to `rtl` and [write your own labels](docs:docs/#languages) for the toolbar.
