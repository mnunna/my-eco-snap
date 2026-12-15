# Design

## Context

The notebook and the dashboard already read every record at once, so both can hand their records to one map component.

## Goals / Non-Goals

**Goals:** see where finds cluster, with or without a connection, without leaving the page.

**Non-Goals:** offline map images, showing the user's own position, routes, or sharing a map.

## Decisions

### 1. One component, used twice
`ObservationMap` gets a list of records and shows them. The notebook gives it the records in its list; the dashboard gives it all of them.

### 2. The grid is always there, the online background lies over it
With no signal, or when an image does not load, the grid shows through. There is no separate offline map to keep working.

### 3. Records that overlap are opened one after the other
Tapping a pin collects every pin under it on the screen, and the summary says "1 of 3 here". *Alternative:* a library that groups pins. Rejected: more to download, and pins at exactly the same spot still need an answer.

### 4. The summary is below the map, not on it
On a small phone it would cover the pins and the zoom buttons.

### 5. The page can always be scrolled
The map is never taller than 55% of the screen, so there is page left to drag. A mouse wheel scrolls the page; a pinch on a trackpad zooms the map.

### 6. The background is on, and can be turned off
Only the map images for the area on screen are requested. The choice is remembered on the device. The service worker ignores other websites, so it saves no map images.

### 7. Tests never contact OpenStreetMap
Its rules forbid automated browsing. The tests answer those requests themselves.

## Risks / Trade-offs

- [The map provider can see the area viewed] → The app says so next to the switch that turns it off.
- [The browser says "online" without a working connection] → A note explains that the background could not load; pins still work.
- [OpenStreetMap is a donated service without guarantees] → The address is in one place in the code. Pins do not depend on it.

## Migration Plan

No data is changed.
