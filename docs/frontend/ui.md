# UI

Notes on the component library, semantic token system, and theming.

## Component Library

All components are built from scratch. No headless libraries, no third-party UI kits. Full control
over markup, accessibility, and styling.

Components live in `src/lib/client/ui/` organized by purpose. Each component gets its own directory
(e.g., `button/Button.svelte`).

## Icons

Import Lucide icons individually from their subpath module, not from the `@lucide/svelte` root
barrel:

```ts
import House from '@lucide/svelte/icons/house';
import Trash2 from '@lucide/svelte/icons/trash';
```

Importing from the root package pulls the full icon set through Vite SSR in dev and ships an
oversized client dev bundle. ESLint enforces this rule across `src/` for both static and dynamic
imports. Type-only imports from the root package
(`import type { LucideIcon, LucideProps } from '@lucide/svelte'`) remain allowed.

When using an aliased icon name (such as `Trash2`), import from its canonical filename under
`@lucide/svelte/icons/` (`trash`) because alias entrypoints do not ship `.svelte.d.ts` type
declarations.

Theme icons backed by `@lucide/lab` icon nodes live in `src/lib/client/ui/theme/icons/` and render
through the internal `LabIcon.svelte` SVG wrapper instead of importing `Icon` from `@lucide/svelte`.

## Components

### Utils

#### `SEO`

`src/lib/client/ui/utils/SEO.svelte`

Renders `<title>`, Open Graph, Twitter Card, description, and theme-color meta tags via
`<svelte:head>`. Every page must use this component.

| Prop          | Type     | Required | Default                      |
| ------------- | -------- | -------- | ---------------------------- |
| `title`       | `string` | yes      |                              |
| `description` | `string` | no       | Site-wide default            |
| `image`       | `string` | no       | GitHub-hosted `icon.png` URL |

```svelte
<script lang="ts">
	import SEO from '#lib/client/ui/utils/SEO.svelte';
</script>

<SEO
	title="Installation"
	description="How to install Profilarr." />
```

### Button

#### `Button`

`src/lib/client/ui/button/Button.svelte`

Standard button component. Extends `HTMLButtonAttributes` so all native button props are supported.
`rounded` squares one side so the button can sit flush against another control, such as a
`SearchInput` with the opposite `rounded` value.

| Prop           | Type                                                        | Required | Default     |
| -------------- | ----------------------------------------------------------- | -------- | ----------- |
| `variant`      | `'accent' \| 'default' \| 'danger' \| 'outline' \| 'ghost'` | no       | `'default'` |
| `size`         | `'sm' \| 'md' \| 'lg'`                                      | no       | `'md'`      |
| `rounded`      | `'all' \| 'left' \| 'right'`                                | no       | `'all'`     |
| `icon`         | `Component`                                                 | no       |             |
| `iconPosition` | `'left' \| 'right'`                                         | no       | `'left'`    |
| `iconClass`    | `string`                                                    | no       | `''`        |
| `type`         | `'button' \| 'submit' \| 'reset'`                           | yes      |             |

Variant mapping:

- **accent**: accent background, white text
- **default**: surface background, border, standard text (default)
- **danger**: destructive action, red background
- **outline**: transparent with visible border, standard text
- **ghost**: no border, no background, subtle hover

```svelte
<script lang="ts">
	import Button from '#lib/client/ui/button/Button.svelte';
</script>

<Button
	type="button"
	variant="accent">Save</Button>
<Button
	type="button"
	variant="danger"
	size="sm">Delete</Button>
```

### Tooltip

#### `Tooltip`

`src/lib/client/ui/tooltip/Tooltip.svelte`

Wraps any element to show a tooltip on hover or when a focusable child receives keyboard focus.
Portals to `<body>` and clamps to the viewport.

| Prop       | Type                                     | Required | Default    |
| ---------- | ---------------------------------------- | -------- | ---------- |
| `text`     | `string`                                 | no       | `''`       |
| `position` | `'top' \| 'bottom' \| 'left' \| 'right'` | no       | `'bottom'` |
| `align`    | `'left' \| 'middle' \| 'right'`          | no       | `'middle'` |
| `class`    | `string` (applied to the inline wrapper) | no       | `''`       |

```svelte
<script lang="ts">
	import Tooltip from '#lib/client/ui/tooltip/Tooltip.svelte';
	import Button from '#lib/client/ui/button/Button.svelte';
</script>

<Tooltip
	text="Save changes"
	position="top">
	<Button type="button">Save</Button>
</Tooltip>
```

### Card

#### `Card`

`src/lib/client/ui/card/Card.svelte`

Surface primitive. Provides background, border, radius, and shadow. Used as the foundation for
panels, navbars, sidebars, modals, and any other bounded surface. Does not handle padding or
positioning - the consumer controls those via class passthrough.

| Prop      | Type                                     | Required | Default |
| --------- | ---------------------------------------- | -------- | ------- |
| `rounded` | `'none' \| 'sm' \| 'md' \| 'lg' \| 'xl'` | no       | `'xl'`  |
| `as`      | `string`                                 | no       | `'div'` |

```svelte
<script lang="ts">
	import Card from '#lib/client/ui/card/Card.svelte';
</script>

<Card class="p-6">Content panel</Card>
<Card
	as="nav"
	rounded="none"
	class="fixed top-0 w-full px-4 py-2">Navbar</Card>
```

### AdaptiveList

#### `AdaptiveList`

`src/lib/client/ui/adaptive-list/AdaptiveList.svelte`

Responsive data list driven by Tailwind `@container` queries against the content column: renders a
`Table` (with horizontal scroll on overflow) at `@2xl` (`42rem`) and above, and a `Card` grid
(one column below `@md`, two columns from `@md` / `28rem`) below. `view="cards"` skips the table
and renders the one-to-two column card grid at every width (for small datasets where a table is
ceremony); `columns` is then unused. Generic over the row type, which must carry a string index
signature. Used by the PCD entity detail pages and the API reference.

`markdown="code"` exports each row's `title`, optional `description`, and fenced `code` using its
`language`, instead of a table. This lets a list show descriptions and copy buttons while its
Markdown artifact includes the full configurations. It does not change the browser layout.

| Prop       | Type                                   | Required           | Default      |
| ---------- | -------------------------------------- | ------------------ | ------------ |
| `data`     | `T[]`                                  | yes                |              |
| `columns`  | `Column<T>[]`                          | in `adaptive` view | `[]`         |
| `view`     | `'adaptive' \| 'cards'`                | no                 | `'adaptive'` |
| `markdown` | `'table' \| 'code'`                    | no                 | `'table'`    |
| `href`     | `(row: T) => string \| undefined`      | no                 |              |
| `cell`     | `Snippet<[row: T, column: Column<T>]>` | no                 |              |
| `card`     | `Snippet<[row: T]>`                    | yes                |              |
| `expanded` | `Snippet<[row: T]>`                    | no                 |              |
| `footer`   | `Snippet`                              | no                 |              |

`columns`, `href`, `cell`, and `expanded` pass through to `Table` (`Column` comes from
`src/lib/client/ui/table/types.ts`: key, header, icon, width, align, sortable). `icon` is an
optional `{ src, alt }` image rendered before the header text. Without `cell`, table cells render
`row[col.key]` directly. `card` renders each row's card-view content; when `href` returns a URL for
a row, both the table row and the card become links. `expanded` only reaches the table: cards never
expand, so a card should carry its own summary of whatever the expanded row shows. A row that has
expanded content and no `href` toggles open on click anywhere in the row, not only on its chevron.
Interactive table rows and linked cards carry `group/row`, so cell content can react to hovering the
whole row (`group-hover/row:underline`); quality profile scoring uses it to underline custom format
names like links. `footer` renders as a full-width last row of the table (a `tfoot` cell) and below
the card grid, for controls such as the quality list's show-disabled button.

```svelte
<script lang="ts">
	import AdaptiveList from '#lib/client/ui/adaptive-list/AdaptiveList.svelte';
	import type { Column } from '#lib/client/ui/table/types.ts';
</script>

<AdaptiveList
	data={rows}
	{columns}>
	{#snippet cell(row, col)}
		{row[col.key]}
	{/snippet}
	{#snippet card(row)}
		<p class="text-sm font-medium">{row.name}</p>
	{/snippet}
</AdaptiveList>
```

### Carousel

#### `Carousel`

`src/lib/client/ui/carousel/Carousel.svelte`

Horizontal scroll-snap track with manual prev/next controls. Content-agnostic: each item renders
through the `item` snippet, which owns its own width and surface. Controls page by one viewport
width, only appear when the track overflows, and disable at each end. Scrolling is smooth only when
the user allows motion.

| Prop        | Type                                 | Required | Default      |
| ----------- | ------------------------------------ | -------- | ------------ |
| `items`     | `T[]`                                | yes      |              |
| `item`      | `Snippet<[item: T]>`                 | yes      |              |
| `label`     | `string` (aria-label)                | no       | `'Carousel'` |
| `itemClass` | `string` (applied to each snap item) | no       | `''`         |

Item width defaults to the snippet's content; pass `itemClass="w-full"` for one item per view.

```svelte
<Carousel
	items={featured}
	label="Featured posts">
	{#snippet item(entry)}
		<Card class="w-72 p-4">{entry.title}</Card>
	{/snippet}
</Carousel>
```

### ListPage

#### `ListPage`

`src/lib/client/ui/list-page/ListPage.svelte`

Page template for entity index pages (dev logs, wiki, PCD entity types). Composes `SEO`,
`PageHeader` (with an `AiMenu` when `artifactPath` is given), an optional intro, an optional
featured `Carousel`, and one `AdaptiveList` per group. Generic over the row type. Grouping happens
in `+page.server.ts` at build time; the component receives `ListGroup<T>[]`
(`{ title?, description?, data }` from `src/lib/client/ui/list-page/types.ts`) and stays dumb. Group
titles render as id'd `h2`s, so `TableOfContents` picks them up. Empty groups are skipped.

| Prop             | Type                                   | Required | Default      |
| ---------------- | -------------------------------------- | -------- | ------------ |
| `title`          | `string` (PageHeader + SEO)            | yes      |              |
| `seoDescription` | `string`                               | no       |              |
| `description`    | `Snippet` (rich intro under header)    | no       |              |
| `groups`         | `ListGroup<T>[]`                       | yes      |              |
| `columns`        | `Column<T>[]` (unused in `cards` view) | no       | `[]`         |
| `view`           | `'adaptive' \| 'cards'` (passthrough)  | no       | `'adaptive'` |
| `href`           | `(row: T) => string \| undefined`      | no       |              |
| `cell`           | `Snippet<[row: T, column: Column<T>]>` | no       |              |
| `card`           | `Snippet<[row: T]>`                    | yes      |              |
| `artifactPath`   | `string` (enables AiMenu)              | no       |              |
| `carousel`       | `number` (count; presence enables)     | no       |              |
| `carouselCard`   | `Snippet<[row: T]>`                    | no       | `card`       |

The carousel draws from all groups flattened. The pre-rendered HTML carries the first N entries
(deterministic, so no hydration mismatch); a client-side shuffle replaces them after mount.
`ListPage` shows one full-width item per view and wraps each in a linked `Card`, mirroring
`AdaptiveList`'s card view, so the list `card` snippet works as the fallback.

```svelte
<ListPage
	title="Dev Logs"
	groups={[{ data: logs }]}
	{columns}
	href={(row) => `/dev-logs/${row.slug}`}
	artifactPath="/dev-logs.md"
	carousel={4}>
	{#snippet card(row)}
		<p class="font-medium">{row.title}</p>
	{/snippet}
</ListPage>
```

### PageHeader

#### `PageHeader`

`src/lib/client/ui/header/PageHeader.svelte`

Page title with optional metadata, tags, supplementary badges, and actions. `metaEnd` renders on the
right of the metadata row, under the actions, such as a docs page's last-updated date. Supplementary
badges render in the same row as tags through the `badges` snippet.

| Prop      | Type       | Required | Default |
| --------- | ---------- | -------- | ------- |
| `title`   | `string`   | yes      |         |
| `tags`    | `string[]` | no       |         |
| `badges`  | `Snippet`  | no       |         |
| `meta`    | `Snippet`  | no       |         |
| `metaEnd` | `Snippet`  | no       |         |
| `actions` | `Snippet`  | no       |         |

### PageFooter

#### `PageFooter`

`src/lib/client/ui/footer/PageFooter.svelte`

Closes a docs page with links to the pages it points readers at next, as `Card` links with each
page's title and blurb. `Article.svelte` renders it below the content from the page's resolved
`next` frontmatter (see [content.md](../backend/content.md#profilarr-documentation)). Renders
nothing when there are no links. The "Next" label is not a heading, so the table of contents leaves
it out.

| Prop    | Type        | Required | Default |
| ------- | ----------- | -------- | ------- |
| `links` | `DocLink[]` | yes      |         |

### Tabs

#### `Tabs`

`src/lib/client/ui/tabs/Tabs.svelte`

A tab bar above one panel, styled like the tabs in Profilarr's own UI: labels with optional icons on
a bottom border, with the selected tab underlined in the accent color. It follows the WAI-ARIA tabs
pattern: `tablist`, `tab`, and `tabpanel` roles, arrow keys to move between tabs, and Home and End
to jump to the ends. The `panel` snippet receives the selected tab and renders its content. `value`
is bindable.

| Prop    | Type                                                | Required | Default         |
| ------- | --------------------------------------------------- | -------- | --------------- |
| `items` | `{ id: string; label: string; icon?: Component }[]` | yes      |                 |
| `label` | `string`                                            | yes      |                 |
| `panel` | `Snippet<[TabItem]>`                                | yes      |                 |
| `value` | `string`                                            | no       | first item's id |
| `class` | `string`                                            | no       |                 |

### Kbd

#### `Kbd`

`src/lib/client/ui/kbd/Kbd.svelte`

Semantic keyboard-key hint: renders a `<kbd>` element styled as a keycap in Badge's visual language
(border, mono font). Used for the search palette's footer hints (`default`) and the search trigger's
shortcut (`outline`, transparent over the trigger's own surface).

| Prop      | Type                     | Required | Default     |
| --------- | ------------------------ | -------- | ----------- |
| `variant` | `'default' \| 'outline'` | no       | `'default'` |
| `size`    | `'sm' \| 'md'`           | no       | `'sm'`      |
| `class`   | `string`                 | no       |             |

`default` fills with `bg-surface-muted`; `outline` is transparent with just the border, for use over
a surface that already has its own fill.

```svelte
<span class="flex items-center gap-1.5"><Kbd>⌘K</Kbd> open</span>
```

### Dialog

#### `Dialog`

`src/lib/client/ui/dialog/Dialog.svelte`

Minimal modal shell on the native `<dialog>` element: top-layer rendering, focus trap, and Escape
handling come from the browser. Provides the panel surface (border, radius, shadow, backdrop) and
nothing else. No chrome, no padding, no width: consumers compose those. Backdrop click closes, and
the page behind is scroll-locked while open (`showModal()` makes the background inert but not
scroll-proof).

| Prop        | Type                 | Required | Default |
| ----------- | -------------------- | -------- | ------- |
| `open`      | `boolean` (bindable) | no       | `false` |
| `onclose`   | `() => void`         | no       |         |
| `ariaLabel` | `string`             | no       |         |
| `bare`      | `boolean`            | no       | `false` |
| `class`     | `string`             | no       | `''`    |
| `header`    | `Snippet`            | no       |         |
| `footer`    | `Snippet`            | no       |         |

`header` and `footer` render as fixed regions above and below the content, separated by borders
(unpadded; the snippet provides its own padding). When height is constrained via `class` (e.g.
`max-h-[60vh]`), the children region scrolls between them.

`bare` drops the panel surface (border, background, shadow) and strengthens the backdrop to a heavy
blur, for content that floats over the page, like `ImagePreview`.

Opens with a 150ms fade and rise (via `@starting-style`; browsers without support snap, and reduced
motion is respected). Close is instant by design.

Default position is centered. Override with margin utilities via `class` (margin longhands beat the
internal `m-auto` shorthand), e.g. `mt-[12svh]` for a command-palette position.

```svelte
<script lang="ts">
	import Dialog from '#lib/client/ui/dialog/Dialog.svelte';

	let open = $state(false);
</script>

<Dialog
	bind:open
	ariaLabel="Confirm deletion"
	class="w-full max-w-md">
	<div class="p-6">...</div>
</Dialog>
```

### PageActionsMenu

#### `PageActionsMenu`

`src/lib/client/ui/page-actions/PageActionsMenu.svelte`

Unified page-level menu for page views, machine-readable formats, and AI actions. Composes `Button`,
`Dropdown`, `DropdownHeader`, and `DropdownItem`. Entity pages provide copy or download format
actions plus their Markdown artifact and page paths. Setting `viewSwitcher` adds Rich view and YAML
view choices under Page view, with the active choice selected. Page formats contains the entity
format actions followed by Copy page as Markdown and View as Markdown; AI actions contains the
assistant links. Passing `groupArtifactPath` adds a Group section, which docs pages with child pages
use: it copies, views, or opens in an assistant the Markdown of the page and every page under it.
Passing `editUrl` adds an Edit this page item under Contribute, which docs pages use to open their
source on GitHub. Successful copies close the menu and replace the trigger with a green confirmation
for two seconds; failures use the same pattern with the danger state.

### Search

#### `SearchPalette`

`src/lib/client/ui/search/SearchPalette.svelte`

The site search: the sidebar search field and its command palette over the client-side scorer (see
[backend/search.md](../backend/search.md)). Renders `SearchInput` in `popup` mode with the `mod+k`
shortcut, so Ctrl+K / Cmd+K opens and closes it. The popup lazy-loads the core and active-database
index files on first open and renders a flat ranked list with type `Badge`s, in the exact order the
scorer returns. An empty query shows a prompt to start typing. Arrow keys and Enter navigate through
`SearchInput`'s `onkeydown`; clicks and Enter close the popup and `goto` the result. The query
resets on close, so the sidebar field always reads as an empty search. Mounted once in the sidebar.

| Prop       | Type     | Required | Default |
| ---------- | -------- | -------- | ------- |
| `database` | `string` | yes      |         |

### Input

#### `SearchInput`

`src/lib/client/ui/input/SearchInput.svelte`

Search field: search icon, placeholder, control border and shadow, and a key hint on the right with
a tooltip naming the shortcut. A clear button replaces the hint once the field has a value, or
always when `clearable` is set; `onclear` runs after it empties the text.

`mode` decides where typing happens. `inline` is a text field; Escape clears it. `popup` is a button
that opens the field in a `Dialog` with the `results` snippet below it and the optional `footer`
snippet under that; the button shows the current value, so a query typed in the popup stays visible
after it closes. `popupPlaceholder` overrides the placeholder inside the popup, where there is room
for more detail. `responsive` is inline at `@2xl` (`42rem` container width) and up and a popup
below, matching `AdaptiveList`'s table and card breakpoint. The value is shared between the field and the popup. `onkeydown` runs for
both inputs before the built-in handling; calling `preventDefault()` skips it, so consumers can add
keyboard navigation over their results.

`leading` renders inside the field before the text, in the inline field, the popup trigger, and the
popup (used for filter badges; the field wraps onto more lines as it fills). `error` shows a message
under the field, and incrementing `shakes` shakes the visible field, skipped under reduced motion.
`append` renders once, flush against the right of the field in every mode and stretched to its
height; pair it with `rounded="left"` for a flush join, or give it a margin to sit apart (the
quality profile sort button does).

`shortcut` is a single key, optionally prefixed with `mod+` for Ctrl or Cmd (`'/'`, `'mod+k'`).
Pressing it focuses the inline field when visible and opens the popup otherwise; a `mod+` shortcut
also closes an open popup. Plain-key shortcuts are ignored while another field has focus. `rounded`
squares one side (`left` rounds only the left corners) so a control can sit flush against the field.
Inputs use a 16px font on small screens so iOS does not zoom on focus.

| Prop               | Type                                  | Required | Default       |
| ------------------ | ------------------------------------- | -------- | ------------- |
| `value`            | `string` (bindable)                   | yes      |               |
| `placeholder`      | `string`                              | no       | `'Search...'` |
| `popupPlaceholder` | `string`                              | no       | `placeholder` |
| `label`            | `string` (aria-label)                 | no       | `placeholder` |
| `mode`             | `'inline' \| 'popup' \| 'responsive'` | no       | `'inline'`    |
| `shortcut`         | `string`                              | no       |               |
| `rounded`          | `'all' \| 'left' \| 'right'`          | no       | `'all'`       |
| `open`             | `boolean` (bindable)                  | no       | `false`       |
| `leading`          | `Snippet` (inside the field)          | no       |               |
| `append`           | `Snippet` (right of the field)        | no       |               |
| `error`            | `string`                              | no       |               |
| `shakes`           | `number`                              | no       | `0`           |
| `clearable`        | `boolean`                             | no       | `false`       |
| `onclear`          | `() => void`                          | no       |               |
| `results`          | `Snippet` (popup body)                | no       |               |
| `footer`           | `Snippet` (under the popup body)      | no       |               |
| `onkeydown`        | `(event: KeyboardEvent) => void`      | no       |               |
| `class`            | `string` (applied to the wrapper)     | no       | `''`          |

```svelte
<SearchInput
	bind:value={query}
	placeholder="Search..."
	mode="responsive"
	shortcut="/"
	results={matches} />
```

#### `FilterInput`

`src/lib/client/ui/input/FilterInput.svelte`

Rule-based filter built on `SearchInput`. Rules use dot syntax, `field.operator.value`, parsed by
`src/lib/shared/utils/filter/rules.ts`: `name.contains."1080p"`, `tag.is.Audio`, `radarr.gt.1000`.
Text fields take `contains` and `is`; list fields take `is` (any item) and `contains`; number fields
take `gt`, `gte`, `lt`, `lte`, and `eq`. Quotes are needed only when a value has spaces. All rules
AND.

Rules filter only once committed: Enter turns each rule in the text into a badge in the field, and
any invalid rule shakes the field and shows the reason. Words that do not start with a known field
are plain words: they filter across every text and list field once typing pauses for `debounce`
milliseconds, stay in the text when rules around them commit, and never become badges (Enter on
plain words alone is rejected with an example rule). Clicking a badge inverts it, shown as a red
badge; its × removes it, and Backspace on an empty field removes the last one. The clear button
removes every rule.

A suggestion list follows the text being typed: fields, then operators, then known values. Arrow
keys move through it, Enter or Tab picks, and picking a value commits the rule. A half-typed rule
highlights the first suggestion so Enter completes it; a complete rule highlights nothing so Enter
commits it. Inline, suggestions open in a `Dropdown` under the field; Escape, scrolling, or zooming
hides it until the next keystroke; in the popup they sit above the `results` snippet.

Consumers filter rows with the bindable `active` (committed rules plus debounced plain words) and
`matchesAll`. Each field declares its key, label, type, a `value` accessor, and optional
`suggestions`.

| Prop          | Type                                  | Required | Default       |
| ------------- | ------------------------------------- | -------- | ------------- |
| `fields`      | `FilterField<T>[]`                    | yes      |               |
| `rules`       | `FilterRule[]` (bindable)             | no       | `[]`          |
| `value`       | `string` (bindable)                   | no       | `''`          |
| `active`      | `FilterRule[]` (bindable, output)     | no       | `[]`          |
| `debounce`    | `number` (ms)                         | no       | `150`         |
| `placeholder` | `string`                              | no       | `'Filter...'` |
| `mode`        | `'inline' \| 'popup' \| 'responsive'` | no       | `'inline'`    |
| `shortcut`    | `string`                              | no       |               |
| `rounded`     | `'all' \| 'left' \| 'right'`          | no       | `'all'`       |
| `results`     | `Snippet` (popup body)                | no       |               |
| `append`      | `Snippet` (passed to `SearchInput`)   | no       |               |
| `class`       | `string` (applied to the wrapper)     | no       | `''`          |

### Nav

#### `NavGroup`

`src/lib/client/ui/nav/NavGroup.svelte`

Collapsible navigation section with a split header. The left side is a link, the right side is a
chevron toggle. Both highlight on hover of either via group hover. Children render with a vertical
connector line and a slide transition.

| Prop         | Type                                                | Required | Default  |
| ------------ | --------------------------------------------------- | -------- | -------- |
| `label`      | `string`                                            | yes      |          |
| `href`       | `string`                                            | yes      |          |
| `icon`       | `Component`                                         | no       |          |
| `badge`      | `number`                                            | no       | `0`      |
| `open`       | `boolean \| 'auto'`                                 | no       | `'auto'` |
| `childHrefs` | `string[]`                                          | no       | `[]`     |
| `nested`     | `boolean`                                           | no       | `false`  |
| `class`      | `string` (replaces the default `mb-4` root spacing) | no       |          |

`open` defaults to `'auto'`: the group is open while the current page is inside it (its `href`, a
path under it, or one of `childHrefs`) and closed otherwise. A chevron toggle overrides that until
the next navigation, and clicking the header link clears it. `childHrefs` is for groups whose child
pages don't share the `href` prefix, such as docs pages with flat URLs. A boolean `open` fixes the
starting state instead, and a toggle then sticks. Every group in the sidebar uses `'auto'`.

Active state: exact match when children exist, prefix match otherwise. Active renders with
`bg-surface border-border shadow-control` (Button default treatment). Groups nested inside
`NavGroupLabel` pass `class="mb-1"` for tighter spacing. A group inside another group, like a docs
page with its own child pages, sets `nested` so its inactive header takes `NavItem`'s colors
(`text-text-muted`, `text-text` on hover) and only the chevron sets it apart from the items beside
it.

#### `NavItem`

`src/lib/client/ui/nav/NavItem.svelte`

Child navigation link, used inside NavGroup.

| Prop            | Type               | Required | Default |
| --------------- | ------------------ | -------- | ------- |
| `label`         | `string`           | yes      |         |
| `href`          | `string`           | yes      |         |
| `icon`          | `Component`        | no       |         |
| `image`         | `string`           | no       |         |
| `badge`         | `number`           | no       | `0`     |
| `activePattern` | `string \| RegExp` | no       |         |

`image` renders an `<img>` element before the label. Used for arr-type icons on PCD media entities.

Active state derived from current pathname. If `activePattern` is provided, uses string includes or
regex test. Otherwise exact or prefix match against `href`.

#### `NavGroupLabel`

`src/lib/client/ui/nav/NavGroupLabel.svelte`

NavGroup's split-header language for a sidebar section: the left side names the section, the right
chevron collapses the children it scopes. With `href` the left side is a link to the section's own
page and gets NavGroup's active treatment on that page, and both sides highlight on hover of either,
as on NavGroup; without it the left side is a plain label.

| Prop           | Type                | Required | Default |
| -------------- | ------------------- | -------- | ------- |
| `label`        | `string`            | yes      |         |
| `href`         | `string`            | no       |         |
| `icon`         | `Component`         | no       |         |
| `open`         | `boolean \| 'auto'` | no       | `true`  |
| `sectionPaths` | `string[]`          | no       | `[]`    |

`open` works as on NavGroup, except the default is `true`. In `'auto'` mode the section is inside
when the current path is `href` or one of `sectionPaths`, or starts with one of them followed by
`/`. `sectionPaths` is for sections whose pages live outside `href`.

The sidebar has four sections. Home links to `/` and stays open. The PCD subtree is labelled with
the active database's name and icon, links to its landing page at `/pcd/{database}`, and uses
`'auto'`; switching the database happens in the navbar database switcher (see
[backend/content.md](../backend/content.md#database-selection)). Dev Logs and Wiki link to their
list pages, use `'auto'`, and list their articles directly as `NavItem`s.

```svelte
<NavGroupLabel
	label="Dev Logs"
	href="/dev-logs"
	icon={Rss}
	open="auto">
	{#each data.devLogs as log (log.href)}
		<NavItem
			label={log.title}
			href={log.href} />
	{/each}
</NavGroupLabel>
```

### Toc

#### `TableOfContents`

`src/lib/client/ui/toc/TableOfContents.svelte`

The floating "On This Page" panel. Mounted once in the root layout, keyed by pathname so the heading
scan reruns on every client-side navigation. On mount it reads the page's `<article>` element:
headings (`h1` to `h3`) with ids become entries, and the first `h1` (with or without an id) becomes
a title link back to `#top`. Renders nothing on pages without id'd headings. Headings carrying a
`data-method` attribute get a color-coded HTTP method label (used by the API reference).

No props. Positioning is owned by the root layout, not the component, using `:root` shell layout
tokens in `src/routes/layout.css` (`--layout-sidebar-width: 20rem`, `--layout-content-width: 56rem`,
`--layout-toc-width: 14rem`, `--layout-toc-gap: 2rem`). Every route uses the unified `56rem` (`4xl`)
content column inside an `@container` wrapper. Below `1500px`, the content column centers in `<main>`
and the TOC rail is hidden. At `1500px` and above, `.page-shell` switches to a two-column CSS Grid
with a sticky reserved right rail (`position: sticky`) that scrolls internally when taller than the
viewport and stays reserved even on pages without headings so navigation never shifts content
horizontally.

### Dropdown

`Dropdown` (`src/lib/client/ui/dropdown/Dropdown.svelte`) is the portaled, fixed-position menu panel
under every dropdown. Its position is computed once when it opens, so it requires an `ondismiss`
callback and fires it on any scroll outside the panel or any zoom (window resize, or visual viewport
resize for pinch zoom); consumers close the menu there.

#### `DropdownSelect`

`src/lib/client/ui/dropdown/DropdownSelect.svelte`

Select control backed by a dropdown menu. Wraps `Dropdown`, `DropdownHeader`, and `DropdownItem`.

| Prop          | Type                                                                   | Required | Default       |
| ------------- | ---------------------------------------------------------------------- | -------- | ------------- |
| `value`       | `string` (bindable)                                                    | yes      |               |
| `options`     | `{ value: string; label: string; icon?: Component; emoji?: string }[]` | yes      |               |
| `label`       | `string`                                                               | no       |               |
| `header`      | `string`                                                               | no       |               |
| `placeholder` | `string`                                                               | no       | `'Select...'` |
| `minWidth`    | `string`                                                               | no       | `'8rem'`      |
| `position`    | `'left' \| 'right' \| 'middle'`                                        | no       | `'left'`      |
| `placement`   | `'auto' \| 'bottom' \| 'top'`                                          | no       | `'auto'`      |
| `disabled`    | `boolean`                                                              | no       | `false`       |
| `iconOnly`    | `boolean`                                                              | no       | `false`       |
| `variant`     | `'accent' \| 'default' \| 'danger' \| 'outline' \| 'ghost'`            | no       | `'default'`   |
| `size`        | `'sm' \| 'md' \| 'lg'`                                                 | no       | `'md'`        |
| `onchange`    | `(value: string) => void`                                              | no       |               |

`header` renders a `DropdownHeader` at the top of the menu (e.g. "Theme", "Database"). `iconOnly`
renders just the matched option's icon as the trigger button. An option `emoji` takes precedence
over its `icon`, in menu items and in the `iconOnly` trigger. Emoji rendering is platform-owned:
glyphs differ across operating systems.

### Badge

#### `Badge`

`src/lib/client/ui/badge/Badge.svelte`

Inline label for tags, statuses, and counts.

| Prop        | Type                                                                    | Required | Default     |
| ----------- | ----------------------------------------------------------------------- | -------- | ----------- |
| `variant`   | `'subtle' \| 'solid' \| 'outline'`                                      | no       | `'solid'`   |
| `color`     | `'neutral' \| 'accent' \| 'success' \| 'warning' \| 'danger' \| 'info'` | no       | `'neutral'` |
| `size`      | `'sm' \| 'md'`                                                          | no       | `'sm'`      |
| `pill`      | `boolean`                                                               | no       | `false`     |
| `icon`      | `Component`                                                             | no       |             |
| `iconColor` | `string`                                                                | no       |             |
| `link`      | `boolean`                                                               | no       | `false`     |

`iconColor` applies a custom class to the leading icon (e.g. `"text-info-icon"`). `link` appends an
`ExternalLink` icon on the right, signalling the badge is a clickable link.

```svelte
<Badge>Default</Badge>
<Badge
	color="success"
	pill>Published</Badge>
<Badge
	variant="outline"
	color="danger">Removed</Badge>
<a
	href="https://regex101.com/r/abc123"
	target="_blank"
	rel="noopener noreferrer">
	<Badge
		variant="outline"
		icon={FlaskConical}
		iconColor="text-info-icon"
		link
		pill>regex101</Badge>
</a>
```

### DateTime

#### `DateTime`

`src/lib/client/ui/datetime/DateTime.svelte`

Renders a formatted `<time>` element with a `datetime` attribute for SEO.

| Prop     | Type                             | Required | Default  |
| -------- | -------------------------------- | -------- | -------- |
| `date`   | `string`                         | yes      |          |
| `format` | `'short' \| 'long' \| 'numeric'` | no       | `'long'` |

Short format: "May 17". Long format: "May 17, 2026". Both are fixed to en-US. Numeric format is all
digits in the visitor's locale ("5/17/2026" or "17/05/2026"), for dense tables; the prerendered text
uses the build machine's locale and is patched on hydration (see the locale note in
[seo.md](./seo.md#locale-dependent-text)). The `datetime` attribute is always ISO. Accepts ISO date
strings and full ISO timestamps (as produced by YAML date parsing).

### Author

#### `Author`

`src/lib/client/ui/author/Author.svelte`

Author display with optional avatar and link, on a bordered surface like the site's buttons. Shows
the avatar, or a lucide `User` icon when no avatar is provided. The linked variant adds an
`ExternalLink` icon and a hover state. A tooltip labels it "Author".

| Prop     | Type           | Required | Default |
| -------- | -------------- | -------- | ------- |
| `name`   | `string`       | yes      |         |
| `avatar` | `string`       | no       |         |
| `href`   | `string`       | no       |         |
| `size`   | `'sm' \| 'md'` | no       | `'sm'`  |

### CopyMarkdown

#### `CopyMarkdown`

`src/lib/client/ui/copy-markdown/CopyMarkdown.svelte`

Copies a markdown artifact to the clipboard for LLM consumption (see
[backend/llm.md](../backend/llm.md)). Fetches the given URL and writes the response text, with
copy-to-checkmark feedback matching `CodeBlock` and a brief alert-icon state if the fetch or
clipboard write fails. Content-agnostic by design: it takes a URL and nothing else.

| Prop        | Type                                | Required | Default            |
| ----------- | ----------------------------------- | -------- | ------------------ |
| `url`       | `string`                            | yes      |                    |
| `label`     | `string`                            | no       | none (icon-only)   |
| `ariaLabel` | `string`                            | no       | `Copy as Markdown` |
| `variant`   | `'default' \| 'outline' \| 'ghost'` | no       | `'outline'`        |
| `size`      | `'sm' \| 'md'`                      | no       | `'sm'`             |

Icon-only placements should be wrapped in a `Tooltip` at the call site. With several copy buttons on
one page, the tooltip and `ariaLabel` must state the copy scope, not just the format:

```svelte
<script lang="ts">
	import CopyMarkdown from '#lib/client/ui/copy-markdown/CopyMarkdown.svelte';
	import Tooltip from '#lib/client/ui/tooltip/Tooltip.svelte';
</script>

<CopyMarkdown
	url="/api/v1.md"
	label="Copy page"
	variant="default" />

<Tooltip text="Copy Databases as Markdown">
	<CopyMarkdown
		url="/api/v1/databases.md"
		ariaLabel="Copy Databases as Markdown" />
</Tooltip>
```

### AiMenu

#### `AiMenu`

`src/lib/client/ui/ai-menu/AiMenu.svelte`

Page-level AI actions menu: a sparkle icon button opening a dropdown with "Copy page as Markdown",
"View as Markdown", "Open in Claude", and "Open in ChatGPT". Composed from `Button`, `Dropdown`, and
`DropdownItem`. The copy item shares its fetch-and-copy logic with `CopyMarkdown`; assistant deep
links are built by `assistantLink` in `src/lib/shared/utils/llm/`. One per page, in the `PageHeader`
actions. See [backend/llm.md](../backend/llm.md).

| Prop           | Type     | Required | Default                                       |
| -------------- | -------- | -------- | --------------------------------------------- |
| `artifactPath` | `string` | yes      |                                               |
| `pagePath`     | `string` | yes      |                                               |
| `prompt`       | `string` | no       | `Read {url} so I can ask questions about it.` |

`prompt` is a template for the assistant links; the `{url}` token is replaced per assistant (Claude
gets the markdown artifact URL, ChatGPT the page URL). Pages with a clear task should override it,
e.g. the API reference uses `Read {url} and help me use this API.`

```svelte
<script lang="ts">
	import AiMenu from '#lib/client/ui/ai-menu/AiMenu.svelte';
</script>

<AiMenu
	artifactPath="/api/v1.md"
	pagePath="/api/v1"
	prompt={'Read {url} and help me use this API.'} />
```

### Markdown

Components for use inside mdsvex content (`.svx` files).

#### `CodeBlock`

`src/lib/client/ui/markdown/code/CodeBlock.svelte`

Renders code as pre-rendered plain HTML, then lazy-loads Shiki and the active tab's language grammar
after hydration. Inactive tab grammars load when selected. Plain-text and unsupported languages stay
unhighlighted, and highlighting failures leave the readable plain code in place. Long lines scroll
by default; `overflow="wrap"` wraps them at spaces instead. A wrapped line continues at its own
indentation, or just after the comment marker and its space when the line has a comment, so a long
comment reads as one aligned block. `wrapIndent` in `indent.ts` works out that column per line.

With `marks`, `[text]` in the code renders as a `<mark>` in the success tokens, square-cornered,
without the brackets, for showing what a pattern matched in a list of strings. Marked code renders
as plain text and skips Shiki, and the copy button copies the code without the brackets.
`markSegments` and `stripMarks` in `marks.ts` do the splitting. The Markdown mirror ships the
brackets as written and adds a line after the block saying what they mean.

| Prop            | Type                 | Required | Default    |
| --------------- | -------------------- | -------- | ---------- |
| `items`         | `CodeItem[]`         | yes      |            |
| `overflow`      | `'scroll' \| 'wrap'` | no       | `'scroll'` |
| `marks`         | `boolean`            | no       | `false`    |
| `footer`        | `Snippet<[number]>`  | no       |            |
| `headerActions` | `Snippet`            | no       |            |

#### `PromptBuilder`

`src/lib/client/ui/markdown/prompt/PromptBuilder.svelte`

Combines a description field and a small icon button in one bordered control. The button sits inside
the top-right corner, with a Copy AI Prompt tooltip and copy feedback. The textarea leaves space for
the button. It replaces `[User’s description]` in the supplied prompt's `code` with the user's text
and copies the result locally. The button stays disabled until the description contains text and
reports copy success or failure. Prompt data, including schemas, stays out of the browser layout.
The Markdown mirror exports the complete template through `componentsToMarkdown` when the prompt is
exported from the page's `data.ts`.

| Prop          | Type          | Required | Default |
| ------------- | ------------- | -------- | ------- |
| `prompt`      | `CodeExample` | yes      |         |
| `placeholder` | `string`      | no       | `''`    |

#### `FileTree`

`src/lib/client/ui/markdown/tree/FileTree.svelte`

Renders a folder and file tree from nested data, for docs pages that show a directory layout.
Folders (entries with `children`, even an empty array) get a folder icon and a trailing slash, files
get a file icon, and an optional `note` follows each name in muted text. Children indent under a
vertical guide line. It uses divs with list roles instead of `ul` and `li`, so the prose list styles
don't apply inside docs content. The data type, `TreeNode`, lives in
`src/lib/shared/utils/llm/components.ts` so the Markdown mirror can serialize the same data as a
plain-text tree.

| Prop    | Type         | Required | Default |
| ------- | ------------ | -------- | ------- |
| `items` | `TreeNode[]` | yes      |         |

#### `ThemeImage`

`src/lib/client/ui/markdown/image/ThemeImage.svelte`

Renders two images and uses CSS to show the correct one based on the active theme. No flash on load
because the inline script in `app.html` sets `data-theme` before first paint. Which image shows is
driven by the `--theme-image-*` tokens each theme declares; the component never enumerates themes.

| Prop        | Type         | Required | Default |
| ----------- | ------------ | -------- | ------- |
| `dark`      | `string`     | yes      |         |
| `light`     | `string`     | yes      |         |
| `alt`       | `string`     | yes      |         |
| `caption`   | `string`     | no       |         |
| `border`    | `boolean`    | no       | `false` |
| `preview`   | `boolean`    | no       | `true`  |
| `onpreview` | `() => void` | no       |         |

`caption` shows centered muted text below the image, and below the image in the preview. Backticks
mark inline code, as in Markdown, so the Markdown mirror can pass the caption through unchanged.
`Screenshots` renders its captions this way too. A captioned image renders as a `<figure>`, so it
can't sit inside a paragraph; one without a caption stays inline.

`border` outlines the image with the border token. Profilarr's UI uses the same background colors as
this site, so screenshots of it blend into the page without one.

With `preview` on, the image is a button with a zoom-in cursor, labeled "View larger: {alt}", that
opens it in an `ImagePreview`. Set `preview={false}` for an image that shouldn't open. `onpreview`
replaces the built-in preview, for components that preview a set of images together, like
`Screenshots`.

#### `ImagePreview`

`src/lib/client/ui/markdown/image/ImagePreview.svelte`

A larger view of one image or a set, built on a `bare` `Dialog`, so Escape, backdrop click, the
focus trap, and scroll locking come from there. The image fills most of the viewport in the active
theme's version, with its title and icon (such as the Screenshots tab) in the top left, a close
button in the top right, and its caption below, lined up with the image's edges. A set adds previous
and next buttons on the sides, arrow-key navigation that wraps around, and an "n / total" counter.
It renders only while open, so an image inside a paragraph never puts a `<dialog>` in the
server-rendered HTML.

| Prop     | Type                                                                                                                   | Required | Default |
| -------- | ---------------------------------------------------------------------------------------------------------------------- | -------- | ------- |
| `images` | `{ light: string; dark: string; alt: string; title?: string; icon?: Component; caption?: string; border?: boolean }[]` | yes      |         |
| `open`   | `boolean` (bindable)                                                                                                   | no       | `false` |
| `index`  | `number` (bindable)                                                                                                    | no       | `0`     |

#### `Screenshots`

`src/lib/client/ui/markdown/screenshots/Screenshots.svelte`

Tabbed screenshots: one tab per image, each a `ThemeImage` with an optional caption and an optional
`icon` beside the tab label. An item without both `light` and `dark` shows a dashed placeholder
labeled with the tab name, so a page can lay out its screenshots before the images exist. Pages keep
the items in `data.ts` as `Screenshot[]` (from `src/lib/shared/utils/llm/components.ts`), and the
Markdown mirror lists each image and caption. Clicking an image opens an `ImagePreview` of the whole
set, and stepping through the preview switches the tab underneath.

| Prop    | Type           | Required | Default         |
| ------- | -------------- | -------- | --------------- |
| `items` | `Screenshot[]` | yes      |                 |
| `label` | `string`       | no       | `'Screenshots'` |

#### `MoreInfo`

`src/lib/client/ui/markdown/more-info/MoreInfo.svelte`

A line of links to the pages that cover a step in more detail, such as each step of Quick Start: a
📖 book emoji, "More info:", and the links separated by dots. `pages` lists docs slugs separated by
commas, each with an optional `#anchor` and an optional `: label`. A link shows the page's own title
unless it has a label; pages that share a title, like Build and Test's Custom Formats, need one.
Titles come from the sidebar data in the root layout, so renaming a page updates its links, and an
unknown slug fails the build (`moreInfoLinks` in `src/lib/shared/utils/llm/docs.ts`). The Markdown
mirror turns the tag into `More info:` followed by the links.

| Prop    | Type     | Required | Default |
| ------- | -------- | -------- | ------- |
| `pages` | `string` | yes      |         |

```md
> <MoreInfo pages="docker, installation#the-parser: The parser" />
```

Pages write it in a blockquote, as above, so it sits apart from the step like a note.

#### `Video`

`src/lib/client/ui/markdown/video/Video.svelte`

Video player powered by Plyr. Lazy-loads Plyr and its CSS on mount. Renders a `<figure>` with an
optional caption. `description` says what happens in the video: it's rendered as screen-reader-only
text linked to the player with `aria-describedby`, and it replaces the video in the Markdown
mirrors. The `require-media-alt` lint rule requires it on every authored page.

| Prop          | Type     | Required | Default |
| ------------- | -------- | -------- | ------- |
| `src`         | `string` | yes      |         |
| `title`       | `string` | no       |         |
| `description` | `string` | no       |         |

```svelte
<Video
	src="/video/clip.mp4"
	title="Caption text"
	description="What happens in the clip, described as fully as possible." />
```

#### `Dimensions`

`src/lib/client/ui/markdown/dimensions/Dimensions.svelte`

An animated SVG of a shape gaining a dimension, for the testing pages: regular expressions test
along a line, custom formats across a square, and quality profiles through a cube. `stage` sets what
it draws, and each stage starts where the one before it ends: `1` draws a dot out into a line, `2`
sweeps the line into a square, and `3` turns the camera and extrudes the square into a cube. The
geometry lives in `geometry.ts` next to it: a box whose width, height, and depth grow from zero,
projected through a camera that can turn, with faces and edges that point away from the camera drawn
as hidden.

Edges and dots use `accent-solid`, faces `accent-bg`, and hidden edges and dots `border`, so it
follows the theme. As the camera turns in stage 3, the dots fade into spheres: a radial gradient
from the accent mixed toward white to the accent mixed toward black, lit from the top left. The
shape is drawn at the same scale on every page, so the line, square, and cube share an edge length.
Prerendered HTML shows the finished shape; after hydration the animation plays once, when the figure
scrolls into view. With reduced motion, it stays on the finished shape. `description` is its
accessible name and replaces it in the Markdown mirrors, and the `require-media-alt` lint rule
requires it.

`from` plays every stage from that one up to `stage`, pausing briefly between them, so
`from={1} stage={3}` runs the whole sequence from dot to cube. `loop` plays it forwards, holds,
plays it backwards, and repeats, pausing while the figure is out of view.

| Prop          | Type          | Required | Default |
| ------------- | ------------- | -------- | ------- |
| `stage`       | `1 \| 2 \| 3` | yes      |         |
| `from`        | `1 \| 2 \| 3` | no       | `stage` |
| `loop`        | `boolean`     | no       | `false` |
| `description` | `string`      | yes      |         |

```svelte
<Dimensions
	stage={1}
	description="A dot stretches out into a horizontal line." />
```

#### `InlineIcon`

`src/lib/client/ui/markdown/icon/InlineIcon.svelte`

A Lucide icon inside a sentence, for naming a Profilarr control by the icon it shows, like the
sliders on the profile menu. `icon` picks one from `INLINE_ICONS` in `icons.ts` next to it, so a
page can only use icons added there, and an unknown name fails the build. The icon is `1em` square
and takes the text color, so it matches the text around it. It renders as a `<span>`, so it can sit
inside a paragraph. `label` is its accessible name and replaces it in the Markdown mirrors, and the
`require-media-alt` lint rule requires it.

| Prop    | Type             | Required | Default |
| ------- | ---------------- | -------- | ------- |
| `icon`  | `InlineIconName` | yes      |         |
| `label` | `string`         | yes      |         |

```md
Choose a profile from the profile menu (<InlineIcon icon="sliders" label="sliders icon" />).
```

## Semantic Tokens

All tokens use the `--theme-*` prefix. Components never use raw color values. Tailwind utilities are
available via the `@theme inline` bridge in `layout.css` (e.g., `bg-bg`, `text-text-soft`,
`border-border`, `rounded-control`).

### Surface

| Token                         | Role                |
| ----------------------------- | ------------------- |
| `--theme-bg`                  | Page background     |
| `--theme-bg-image`            | Page pattern        |
| `--theme-surface`             | Card / panel fill   |
| `--theme-surface-muted`       | Subdued surface     |
| `--theme-surface-hover`       | Surface hover state |
| `--theme-surface-hover-muted` | Subdued hover state |

`--theme-bg-image` is painted on every `bg-bg` element, pinned to the viewport so a pattern lines up
across the sidebar, banner, and content. Most themes set it to `none`.

### Text

| Token                 | Role                   |
| --------------------- | ---------------------- |
| `--theme-text`        | Primary body text      |
| `--theme-text-soft`   | Secondary text         |
| `--theme-text-muted`  | Tertiary / placeholder |
| `--theme-text-subtle` | Disabled / decorative  |

### Border

| Token                   | Role            |
| ----------------------- | --------------- |
| `--theme-border`        | Default borders |
| `--theme-border-muted`  | Soft dividers   |
| `--theme-border-subtle` | Faint dividers  |

### Accent

| Token                        | Role               |
| ---------------------------- | ------------------ |
| `--theme-accent-solid`       | Primary action     |
| `--theme-accent-solid-hover` | Primary hover      |
| `--theme-on-accent`          | Text on accent     |
| `--theme-danger-solid`       | Destructive action |
| `--theme-danger-solid-hover` | Destructive hover  |
| `--theme-on-danger`          | Text on danger     |

### Status

Each status (success, warning, danger, info) has four tokens:

| Suffix    | Role            |
| --------- | --------------- |
| `-bg`     | Background fill |
| `-text`   | Text color      |
| `-border` | Border color    |
| `-icon`   | Icon color      |

Example: `--theme-success-bg`, `--theme-warning-text`, `--theme-danger-border`.

### Component Variants

| Token                      | Role                    |
| -------------------------- | ----------------------- |
| `--theme-flush-bg`         | Flush button background |
| `--theme-flush-hover`      | Flush button hover      |
| `--theme-ghost-bg`         | Ghost button background |
| `--theme-ghost-border`     | Ghost button border     |
| `--theme-ghost-label-bg`   | Ghost label background  |
| `--theme-ghost-label-text` | Ghost label text        |

### Typography

| Token               | Role       |
| ------------------- | ---------- |
| `--theme-font-sans` | Sans-serif |
| `--theme-font-mono` | Monospace  |
| `--theme-link-text` | Link color |

### Shape

| Token                       | Role                 |
| --------------------------- | -------------------- |
| `--theme-radius-control-sm` | Small controls       |
| `--theme-radius-control`    | Standard controls    |
| `--theme-radius-card`       | Cards, panels        |
| `--theme-radius-pill`       | Pills, fully rounded |

### Shadows

| Token                           | Role            |
| ------------------------------- | --------------- |
| `--theme-shadow-card`           | Card elevation  |
| `--theme-shadow-control`        | Control resting |
| `--theme-shadow-control-active` | Control pressed |

### Scheme

Each theme declares its own light/dark identity; nothing else enumerates themes.

| Token                 | Role                                            |
| --------------------- | ----------------------------------------------- |
| `--theme-image-light` | `display` for light-variant `ThemeImage` images |
| `--theme-image-dark`  | `display` for dark-variant `ThemeImage` images  |

Themes also declare `color-scheme: light` or `color-scheme: dark` (a plain CSS property, not a
token) so native scrollbars and form controls match.

## Theming

Nine themes, each defining the complete token set. No base+override layering. Theme files live in
`src/styles/themes/`.

```
src/styles/themes/
├── light.css      # :root selector (default)
├── dark.css       # [data-theme="dark"]
├── classic.css    # [data-theme="classic"]
├── nostromo.css   # [data-theme="nostromo"]
├── sumi.css       # [data-theme="sumi"]
├── retro.css      # [data-theme="retro"]
├── roswell.css    # [data-theme="roswell"]
├── voyager.css    # [data-theme="voyager"]
└── sketchbook.css # [data-theme="sketchbook"]
```

### Switching

The active theme is set via `data-theme` on `<html>`. Light is the default (no attribute needed).

- **Persistence**: `localStorage` key `theme`.
- **Flash prevention**: an inline script in `app.html` reads localStorage and sets `data-theme`
  before first paint. The script is list-free: an unknown stored name falls back to `:root` (light)
  because no theme CSS matches it.
- **Store**: `src/lib/client/ui/theme/theme.svelte.ts` provides reactive state and a `set()` method
  for runtime switching.
- **Registry**: `src/lib/client/ui/theme/themes.ts` is the single source of truth for theme identity
  (id, label, icon). The `Theme` type, the `THEMES` array, and the switcher options all derive from
  it.

### Adding a theme

1. Create `src/styles/themes/<id>.css` defining the complete token set (`light.css` is the canonical
   contract), a `color-scheme` declaration, and the `--theme-image-*` tokens.
2. Add an entry to `THEME_DEFINITIONS` in `src/lib/client/ui/theme/themes.ts`.
3. Add the `@import` in `src/routes/layout.css`.

Nothing else: `app.html` and `ThemeImage` never change. The `theme-sync` lint rule (`pnpm lint:ui`)
enforces all of the above, including token-contract completeness.

### Tailwind Bridge

`layout.css` contains a `@theme inline` block that maps `--theme-*` variables to Tailwind's
namespace. This produces utility classes like `bg-bg`, `text-text-soft`, `border-border`,
`rounded-control`, `shadow-card`, etc. Components use these utilities instead of
`bg-[var(--theme-bg)]`.
