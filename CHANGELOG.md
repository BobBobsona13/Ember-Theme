# Changelog

## 1.5.b3

- Browsers load the new CSS after an update.

## 1.5.b2

- The zip now holds the `ember` folder itself. Upload it to your forum's `styles/` folder.
- Unused files removed.

## 1.5.b1

Built and tested on phpBB 3.3.20 (older 3.3 boards keep working).

### Fixed
- Swiping up or down over the index hero on a phone no longer gets stuck: the animated canvas used to swallow every touch.
- The page-load bar and button spinner no longer keep spinning after AJAX actions (poll votes, quick-mod), downloads, or pressing Back. A 12-second safety stop was added.
- Links to a post (#p123, jump to unread, latest post) no longer land under the sticky header.
- Dropdowns inside posts (contact menu, the mobile "…" post tools) are no longer cut off by the post box.
- On phones, header dropdowns (notifications, account) fit the screen instead of hanging off the left edge.
- Polls are readable again: each option is a card with its radio, result bar and share on one row. "No votes" no longer wraps and results still appear after an AJAX vote.
- Long topic titles and long words wrap instead of pushing the page sideways.
- Member list, Who is online and search tables no longer squeeze dates onto 3–5 lines on tablets.
- The empty line between a forum's title and its description is gone.
- The last-post divider runs the full height of the row.
- Small grey text (descriptions, times, explanations) now has enough contrast to read (it was 2.6:1).
- [color=black] text and dark group colours are lifted until they're readable on the dark panels, instead of disappearing.
- Post tool icons no longer turn invisible (red on red) on hover.
- On phones, the hero no longer forces a fixed tall height.
- The breadcrumb arrow points forward (and backward in RTL).
- The stats pill in the hero is labelled after the page it opens ("New posts" or "Active topics").
- The cookie notice uses Ember's colours instead of the default blue.

### Removed
- The Google Fonts request for Open Sans: the theme uses its own Geist font, so this was a wasted third-party request that also leaked visitors' IPs.

### Updated for phpBB 3.3.20
- Templates updated to 3.3.20: escaped asset paths in the footer, the new search result title events, and the latest login, profile, UCP and MCP pages. Every 3.3.20 template event is present.

### Accessibility
- Header menus and footer links no longer pretend to be application menus (role="menu"), so screen readers read them as normal links.
- The index category filter is a group of toggle buttons (aria-pressed) instead of a tab list without tab panels.
- The header menu's labels and descriptions are translated (English, German, French, Spanish, Italian, Dutch, Portuguese, Polish) via `template/ember_lang.html`.

### Performance
- The three.js hero effect (774 KB) only loads on desktops with a mouse, and never with Data Saver on. Phones and tablets get the light 2D version, which pauses while scrolled out of view.

### New
- Letter avatars in warm Ember tones for members without an avatar (posts and private messages).
- Each forum category is one clean card with divided rows, instead of boxes inside boxes with mismatched corners.
- Page titles are bolder so they lead the page.
- Small-caps stat labels replace the red italics.
- Unread forums glow softly.
- A warm spotlight follows the pointer across forum rows.
- A light sweep crosses primary buttons on hover.
- Poll bars grow in when the page loads.
- On wide screens the sticky header spans the full window.
- All motion respects "reduce motion".
- Added LICENSE.txt (GPL-2.0), which the README already referred to, THIRD-PARTY-NOTICES.txt, and the Geist font licence (theme/fonts/OFL.txt) that must ship with the fonts.
- The index category filter supports arrow keys, Home and End.

## 1.3.0

- Header icons redrawn as Lucide line icons (ISC) so every icon shares one weight and size
- Staff dropdown sizes to its content, no more clipped text; notification and profile dropdowns tidied
- Avatars display as fixed-size cropped tiles everywhere (posts, header, member list, profile, control panel), whatever size was uploaded
- Viewing-profile header no longer overlaps the details
- Mobile post avatar fits its tile
- Stylesheets load with a version tag so updates are not hidden by cache

## 1.2.1

- FAQ and BBCode guide rebuilt: padded cards, question/answer typography, two-column index
- Search boxes (header, forum, topic) share one pill design with a centred settings button
- Control panel and moderator panel: aligned menu and content, tidy lists, tables and profile details
- Dark native form controls, consistent file inputs and checkboxes
- Mobile header fits without side-scrolling

## 1.2.0

- Header navigation is now a dropdown menu with a sliding highlight, rotating chevrons and animated panels (after the HextaUI navigation menu, MIT)
- Post view restored to the original layout, lightly polished
- One type scale for settings, control panel and posting forms; labels and fields line up

## 1.1.0

- Header rebuilt: no wrapping, icon buttons, sliding hover highlight
- Post view rebuilt to match the reference layout
- Hero uses the Tubes cursor effect, served locally

## 1.0.0

First release.
