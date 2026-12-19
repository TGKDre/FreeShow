# ProPresenter 7 UI inventory (scraped from the church PC, 2026-12-17)

Ground truth for the Grace City Presenter parity work. Everything below was read off the live
ProPresenter install (`C:\Program Files\Renewed Vision\ProPresenter`) on the church PC, either
from its UI Automation tree or from screen captures of the open app. Nothing here is guessed.

Three capture sources, in machine-readable form on the PC under `%LOCALAPPDATA%`:
`gc_menus.txt` (menu bar popups), `gc_settings_pages.txt` (every Settings page, controls and
toggle values), `gc_editor.txt` / `gc_editor2.txt` (Presentation Editor tree, inspector tabs,
canvas context menu), `gc_ctx2.txt` (playlist cue context menu). The Settings dump contains the
church account details (device name, unlock code, seat state), so only the control labels are
copied here.

## 1. Top menu bar

Bare menu bar (no presentation open): `ProPresenter | File | Edit | Presentation | Screens | View | Window | Help`.
With a presentation loaded in the Show workspace: adds `Calendar`, and the bar becomes
`ProPresenter | File | Edit | Presentation | Screens | Calendar | View | Window | Help`.
In the Presentation Editor workspace two more menus appear after Presentation: `Editor | Reflow`
(giving `ProPresenter | File | Edit | Presentation | Editor | Reflow | Screens | View | Window | Help`).

Full item lists and keyboard accelerators as captured:

### ProPresenter

- About ProPresenter
- Registration…
- Settings
- Settings
- Check for Updates
- Quit  (Ctrl+Q)

### File

- New Presentation  (Ctrl+N)
- New Playlist
- New Library
- Import
- Export
- Print…  (Ctrl+P)

### Edit

- Undo  (Ctrl+Z)
- Redo  (Ctrl+Y)
- Cut  (Ctrl+X)
- Copy
- Paste
- Duplicate  (Ctrl+D)
- Delete  (Delete)
- Select All  (Ctrl+A)
- Deselect All  (Ctrl+Shift+D)
- Search  (Ctrl+F)
- Key Mappings…  (Alt+K)

### Presentation

- New Slide  (Ctrl+Shift+N)
- Next Slide  (Right)
- Previous Slide  (Left)
- Next Background  (Alt+Right)
- Previous Background  (Alt+Left)
- Clear Groups
- Clear Slide  (F2)
- Clear Media  (F3)
- Clear Props  (F4)
- Clear Audio  (F5)
- Clear Messages  (F6)
- Clear Announcements  (F7)
- Clear to Logo  (F12)
- Show Triggered Presentation  (Ctrl+L)
- Show Triggered Announcement  (Ctrl+Shift+L)
- Reveal in Library  (Ctrl+Alt+L)
- Show Slide on Stage Screens Only  (Ctrl+0)

### Editor

- Insert
- Insert
- Text
- Arrangement
- Show Rulers
- Show Theme Guides
- Show Slide Guides
- Zoom

### Reflow

- Bold  (Ctrl+B)
- Italic  (Ctrl+I)
- Underline  (Ctrl+U)
- Strikethrough
- Bigger  (Ctrl+=)
- Smaller  (Ctrl+-)

### Screens

- Audience
- Enable  (Ctrl+1)
- Edit Looks…  (Ctrl+!)
- Stage
- Enable  (Ctrl+2)
- [ProPresenter.DO.OutputConfiguration.SingleScreenArrangement, ProPresenter.DO.Cues.SlideCue]
- [ProPresenter.DO.OutputConfiguration.SingleScreenArrangement, ProPresenter.DO.Cues.SlideCue]
- Edit Layouts…  (Ctrl+4)
- Configure Screens…  (Ctrl+Alt+1)
- Start Capture
- Start Capture
- Capture Settings…

### Calendar

- Enable Calendar
- New Event

### View

- Show  (Ctrl+S)
- Presentation Editor  (Ctrl+E)
- Reflow Editor  (Ctrl+R)
- Bibles  (Ctrl+Alt+Shift+B)
- Continuous Playlist
- Audio Bin  (Ctrl+Shift+A)
- Stage  (Alt+S)
- Timers  (Ctrl+Shift+C)
- Messages  (Ctrl+M)
- Props  (Ctrl+Shift+P)
- Macros  (Ctrl+Shift+M)
- Timecode  (Ctrl+Shift+T)
- Planning Center  (Ctrl+Alt+P)
- Media Bin  (Ctrl+Shift+V)
- Calendar  (Ctrl+Alt+C)
- Action Palette  (Alt+A)
- Test Patterns
- ProContent  (Ctrl+Shift+R)
- ProPresenter Control
- Show Downloads
- Preview

### Window

- Restore
- Minimize
- Maximize
- Welcome to ProPresenter

### Help

- ProPresenter Support
- Knowledge Base
- Video Tutorials
- Report an Issue…
- Submit Feedback…
- Submit Crash Report
- What's New in ProPresenter
- Release Notes
- Find My Mouse  (Alt+M)
- Advanced On Screen Stats

## 2. Workspace toolbar (both Show and Edit)

Buttons left to right, with their automation ids: Search (`MAIN_MENU_EDIT_SEARCH_title`), Text
(`UX_TextStyleButton`), Theme (`UX_ThemeButton`), Show (`MAIN_MENU_VIEW_SHOW_title`),
Edit / Presentation Editor (`MAIN_MENU_VIEW_PRESENTATION_EDITOR_title`), Reflow
(`MAIN_MENU_VIEW_REFLOW_EDITOR_title`), Bible (`MAIN_MENU_VIEW_BIBLES_title`), More (dropdown);
then on the right: ProContent (`GLOBAL_PROCONTENT_NAME`), Media (`MAIN_MENU_VIEW_MEDIA_BIN_title`),
Audience (`MAIN_MENU_SCREEN_ENABLE_AUDIENCE_title`), Stage (`MAIN_MENU_SCREEN_ENABLE_STAGE_title`),
Default (screen layout picker), Live (output state menu).

## 3. Show workspace layout

- Left column (190 px): LIBRARY (list), PLAYLIST (tree with `N ITEMS`), cue list (DocumentCue /
  PlaceholderCue rows), Filter box, MEDIA.
- Centre: `PresentationViewer` (slide grid for the selected presentation), a second bin for
  placeholder media (e.g. "Videos to be Played"), ProContent/media browser at the bottom with
  Filter and zoom slider.
- Right: output preview ("LED Screen"), transport controls (rewind, play, loop, -10s, audio,
  stream icons), TIMERS list, Slide Notes.
- The View menu items map 1:1 to the panels that can be toggled: Timers (Ctrl+Shift+C),
  Messages (Ctrl+M), Props (Ctrl+Shift+P), Macros (Ctrl+Shift+M), Stage (Alt+S), Audio Bin
  (Ctrl+Shift+A), Timecode (Ctrl+Shift+T), Media Bin (Ctrl+Shift+V), Calendar (Ctrl+Alt+C),
  Action Palette (Alt+A), Test Patterns, ProContent (Ctrl+Shift+R), ProPresenter Control, Preview.
  The Timers panel is what the operator uses: one row per timer with name, current value,
  Start/Reset, Edit Timer Name, plus type (Countdown Timer / Countdown to a time / Elapsed) and
  the Allows Overrun checkbox. The three live timers are "Segment Countdown" (00:05:00
  countdown, Allows Overrun on), "Game Timer" (elapsed), "PreShow Countdown" (Countdown to
  5:00:00 AM).

## 4. Context menu on a presentation cue (right-click in the playlist cue list)

Captured verbatim, top to bottom, with separators:

1. Hide Item
2. Add to >            (submenu = every playlist in the library, in library order, each row with the
                        playlist icon; 11 playlists in this install)
3. Arrangement >
4. Destination >
5. Edit
6. Resize >
7. Reflow
8. Copy                Ctrl+C
9. Paste               Ctrl+V
10. Delete             Delete
11. Duplicate          Ctrl+D
12. Show in Library
13. Export as Bundle…
14. Export as Images…

## 5. Presentation Editor (Edit workspace)

Layout:
- Left 200 px: presentation title, slide preview list (`SlidePreview` thumbnails, one per slide
  with its number and group name; the slide list has its own `templateButton` at the top),
  then OBJECTS list (one row per element: "Text..." for TextShape, "Rounded Rect" for
  RoundedRectangleShape).
- Centre: `CanvasScrollViewer` canvas, with a status strip underneath:
  X: --- Y: --- W: --- H: --- ; four visibility/lock toggles; ZoomFactorButton (67%);
  "Slide Notes" label; "Background Color:" with a colour picker button (DarkGray in this deck);
  and a `SlideNoteGridSplitter`.
- Right 289 px: `InspectorTabControl` with tabs `Presentation`, `Slide`, `Build`, plus
  `AddElementButton` floating at the canvas top-left.
- Slide Notes panel at the bottom, with a Show button and a Slide Notes toggle.

Inspector tab contents:
- Presentation: Background checkbox; Size (1920 x 1080 selector); Transition (Choose Transition
  popup); Copyright section: Show On Screen checkbox, Title, Artist, Author, Album, Publisher,
  CCLI #, Year, Artwork.
- Slide: Enabled checkbox; Hot Key; Label (editable text with a dropdown button); Background
  checkbox; Chord Chart (thumbnail, Choose…, Remove); Media Action (…); Video Input Action (…).
- Build: inline transition selector, "Default" line with a Choose… transition popup.
- The inspector also contains (shown when the corresponding element is selected) the tabs
  Layout, Prop, Mask, Theme Slide, Shape, Slide, Text.

Canvas right-click menu (with a text element selected), captured verbatim:

1. Select Element
2. Text...            (label reflects the element under the cursor)
3. Cut                 Ctrl+X
4. Copy                Ctrl+C
5. Paste               Ctrl+V
6. Duplicate           Ctrl+D
7. Delete              Delete
8. Copy Text Style     Alt+Shift+C
9. Paste Text Style    Alt+Shift+V
10. Select All         Ctrl+A
11. Deselect All       Ctrl+Shift+D
12. Bring to Front     Ctrl+Shift+F
13. Send to Back       Ctrl+Shift+B
14. Align >
15. Distribute >
16. Edit Text
17. Edit Text in Overlay Mode
18. Make Editable
19. Hide
20. Lock

## 6. Settings window (ProPresenter > Settings, Ctrl+, )

Window titled "Settings" with a search box, an "Account" chip, nav list on the left and the page
on the right. Nav list, in order: Registration, General, Updates | Screens, Audio, Network,
Inputs, Devices | Media, Import, Integrations, Sync | Groups, Slide Labels.

Pages and controls:
- Registration: seat/account card, Current Seat State dropdown, Unregister, Account Type, Sign In,
  Enter activation code help text.
- General: Show House of Worship Integrations (toggle + description), Share Crash Reports,
  Share ProPresenter Analytics, Logo chooser, Support Files Path, Language (Preferred Language
  combo, restart notice), Copyright (Enable Copyright Display, Copyright Reporting = "Automatically
  report song usage to CCLI").
- Updates: Installed Version, View Release Notes…, Date Last Updated, Check for Updates / Check Now,
  Update Channel (Beta Updates), Notify when updates are available, Available Updates, Latest
  Release, Subscribe to ProPresenter, View Release Notes…, Update Now.
- Screens: Automatically enable screens at launch, Show performance statistics on screen (with
  description), Ignore Background Colors (description), Rendering: Timing Source (Automatic), Render
  Mode (restart required), Configure Screens… button.
- Audio: Channel Count; list of audio devices with Device, Listen On Main, Routing…, Level, Main
  Device / System Setting, Delay; SDI & NDI block with Enable, Routing…, Level, Delay.
- Network: Enable Network; Network Name, IP Address, Port; Network Link / Enabled; ProPresenter
  Remote: Enable ProPresenter Remote, Controller Password (required), Observer Password
  (optional); Stage App: Enable Stage App, Password optional; TCP/IP: Enable TCP Connection, Port,
  API Documentation… button.
- Inputs: Video Inputs list: Name, Device, Alpha Type, Audio Source, Audio Delay, Volume, Channels
  (Channel 1, 2, 3...), Routing…; plus the same per-input controls for additional inputs.
- Devices: MIDI in/out counts, Connect, MIDI Map, and any other device types.
- Media: Media Management: Manage Media Automatically, Relink Missing Media Using Alternative
  Paths (description), Missing Media Search Paths; Video Playback: Use Alt-Click to Suppress Auto
  Start Video (description about Spacebar); Foreground Media Behavior - Audio Playback with
  Presentation / Announcements.
- Import: Scaling (Foreground, Background, Image), Behavior / Duration, Next Behavior, Video
  (Behavior, Playback Behavior, End Behavior, Next Behavior), Audio (Playback Behavior).
- Integrations: Planning Center, MultiTracks, SongSelect by CCLI, Resi with their sign-in state.
- Sync: Repository, Path to Currently Mounted Drive, Sync Direction, Replace Files (warning),
  Include in Sync Service checkboxes (Libraries, Media, Playlists, Themes, Support Files),
  status line and Sync button.
- Groups: Group Name, Group Color, Configure Key Mappings….
- Slide Labels ("Labels"): Slide Label list with Label Color (Transparent) values.

## 7. What this means for Grace City Presenter

Gaps that this capture makes explicit (none of these exist in the fork yet unless noted):
- Menu bar does not carry the item set above (especially Presentation clear commands F2-F7/F12,
  Screens enable/disable/Edit Looks/Edit Layouts/Configure Screens, View panel toggles with
  shortcuts, Editor and Reflow menus).
- The right-click menus (cue list and editor canvas) do not exist; their items and shortcuts are
  the list above.
- The Presentation Editor inspector is missing the Presentation / Slide / Build tab structure and
  the per-element tabs (Layout, Prop, Mask, Theme Slide, Shape, Slide, Text).
- Settings has no settings window at all (the tab names and controls above are its skeleton).
- Timers live only in the bottom drawer; PP keeps them in the right inspector with the same three
  timer rows and the "Allows Overrun" checkbox, and the Timers panel is toggled by Ctrl+Shift+C.

Priority order for the wiring work: (1) context menus, (2) inspector tabs, (3) menu bar and
shortcuts, (4) Settings window skeleton with General / Screens / Network first.

## 8. Wiring status (updated as items land)

### Canvas (editor item) context menu: DONE (first slice)

`edit_box` in `contextMenus.ts` now follows ProPresenter's order and wording:

| ProPresenter item | Grace City Presenter item id | Behaviour |
| --- | --- | --- |
| Select Element | `select_element` | Selects the item that was right-clicked |
| Cut / Copy / Paste / Duplicate / Delete | `cut` `copy` `paste` `duplicate` `delete` | Existing FreeShow clipboard actions |
| Copy Text Style (Alt+Shift+C) | `copy_text_style` | Stores the item's style minus geometry (`top/left/width/height`) |
| Paste Text Style (Alt+Shift+V) | `paste_text_style` | Applies the stored style to the selected item(s), keeping their position |
| Select All (Ctrl+A) / Deselect All (Ctrl+Shift+D) | `select_all_items` `deselect_all_items` | Selects every item on the active slide or clears the item selection |
| Bring to Front (Ctrl+Shift+F) / Send to Back (Ctrl+Shift+B) | `bring_to_front` `send_to_back` | Layer order (same as FreeShow `rearrangeItems`) |
| Align: Left, Center, Right, Top, Middle, Bottom | `pp_align_*` | Aligns selected item(s) to the 1920x1080 slide edges/centre |
| Distribute Evenly / Horizontally / Vertically | `pp_distribute_*` | Needs 3 or more selected items; centres or equal gaps |

FreeShow extras (Dynamic values, item actions, bind, Format, Transition) stay below a separator
after the ProPresenter block. Labels live under a new `pp` section in `public/lang/en.json`.
Align/Distribute submenu item names were scraped from the live ProPresenter canvas menu.

Still to wire from the canvas menu (need new item properties, not yet in FreeShow): Add Text,
Edit Text in Overlay Mode, Edit Media, Make Editable, Hide, Lock.
Next: cue list context menu, presentation editor inspector tabs, menu bar, Settings window.

### Menu bar: DONE (first slice, commit d9ec5467)

The Windows menu bar (`MenuBar.svelte`, layouts in `contextMenus.ts`) is now
`Grace City Presenter | File | Edit | Presentation | View | Help`:

- App menu: About, Settings, Quit (ProPresenter's Registration and Check for Updates have no
  FreeShow equivalent yet).
- File: New Show (empty presentation), New Project, Save, Import, Export, Quit.
- Edit: Undo, Redo, History, Cut, Copy, Paste, Duplicate, Delete, Select All, Deselect All, Search.
- Presentation: New Slide, Next Slide (right arrow), Previous Slide (left arrow), Clear Slide
  (F2), Clear Media (F3), Clear Props (F4), Clear Audio (F5). Next/Previous use OutputHelper,
  so they drive whichever output is active; the clear commands call the output clear helpers.
- Not yet present: Screens, Calendar, Window menus (no corresponding surface in the fork), and
  the Editor / Reflow menus that ProPresenter only shows in the Edit workspace.

Still to wire: cue list right-click menu, editor inspector tabs, Settings window.

### Cue list context menu: DONE (first slice)

Playlist entries (right-click in the show/project list) now follow ProPresenter's cue list order:
Copy, Paste, Delete, Duplicate, then Rename, Mark played, Private. Media cues keep Play with audio,
Play without audio, Play without filters above the same block. See the second slice below for the
remaining ProPresenter cue commands.

### Cue list menu: second slice

The `project_show` context menu now includes the ProPresenter cue commands the fork's data model
supports, in ProPresenter order:

- Add to (submenu): lists the other projects in the library sorted by name and appends clones of
  the selected cue refs to the chosen project's `shows` list through history.
- Arrangement (submenu): lists the show's layouts sorted by name and writes `layout` and
  `layoutInfo` on each selected cue in the current project (or template). The active show's
  `settings.activeLayout` follows when that cue is active.
- Edit: opens the cue's show in the Presentation editor and restores the cue arrangement.
- Copy, Paste, Delete, Duplicate follow Edit.
- Show in Library: opens the Shows drawer, switches to `all` (or the show's archive category),
  sets `activeShow` and selects the show in the library list.
- Export as Bundle...: saves and exports a single-show project bundle through the existing
  `exportProject` pipeline.
- Export as Images...: loads the show, renders the cue arrangement (or active layout) with
  `convertShowSlidesToImages` and writes the JPEGs through `Main.SAVE_IMAGE`.

Rename, Mark played and Private remain in a trailing fork group.

Left out because the fork has no real backing:

- Resize: no cue resize/scale state.
- Reflow: no reflow editor workspace in the fork.

### Cue model: hidden, destination, link state

`ProjectShowRef` now carries the recovered ProPresenter cue fields from
`docs/pp-parity/pp-model-schema.md` as optional properties: `hidden` (`hidden_` / `isHiddenInPreview`),
`linkDisabled` (`linkDisabled_`) and `destination` (`destinationGroupId`). They are optional so existing
saved projects load unchanged; nothing is defaulted or migrated.

- Hide Item / Unhide Item: `pp.hide_item` sets `hidden: true` on the selected cue refs, `pp.unhide_item`
  clears it, both through the history UPDATE path on the active project's `shows` (or template). Hide is
  hidden when every selected cue is already hidden; Unhide only shows when a hidden cue is selected.
- Show Hidden Items (`pp.show_hidden`): toggles the `special.showHidden` flag. By default hidden cues are
  left out of the project cue list; when the flag is on they reappear dimmed so Unhide Item can reach them.
- Playback: next/previous project cue navigation (`getProjectIndex` in `showActions.ts`) and the
  `show_name` / `show_name_next` dynamic values skip hidden cues unless `showHidden` is on.
- Destination (`pp.destination`): submenu lists every project/playlist sorted by name (the cue's current
  `destination` is checked) and writes the chosen project id string to `destination` on the selected cues.
  It is stored informationally until multi-screen output routing exists.
- `linkDisabled` is modelled in the type only; no UI writes it yet (the fork has no live-item link state
  on cues).

### Settings window: DONE (first slice)

The Settings navigation (`SettingsTabs.svelte`, `values/tabs.ts`) now lists the ProPresenter pages
that have real backing settings in the fork, in ProPresenter's order, with separator lines between
clusters instead of headed groups. Internal tab ids are unchanged; only the displayed label keys
and order changed. `settingsTabLabels` in `values/tabs.ts` maps each tab id to its ProPresenter page
name, used by the nav, the page heading and the profile permissions list.

Wired pages:

- General (`general`): language (Preferred Language), 24-hour clock, slide label and contrast
  toggles, group management, slide shortcuts.
- Updates (`other`): Check for Updates, close confirmation, crash reporting, hardware acceleration,
  graphics device.
- Screens (`display_settings`): outputs list, screen position, window/always on top, Blackmagic,
  NDI, OMT, WebRTC, RTMP.
- Audio (`audio`): multi-channel routing, routing graph for inputs, channels and outputs.
- Network (`connection`): RemoteShow, StageShow, ControlShow, OutputShow, API/Companion toggles,
  Remote Clicker. The Content Provider and OBS Studio controls moved out into their own tab.
- Integrations (`integrations`): Planning Center, ChurchApps, APlay, OnStage sign-in and sync
  options, plus OBS Studio.
- Sync (`files`): autosave, auto backup, data location, cloud sync and weekly backup restore.
- Fork extras kept after the ProPresenter pages: Stage (`stage`), Styles (`styles`), Theme
  (`theme`), Smart (`ai`), Profiles (`profiles`).

Not supported (no backing setting in the fork, so no page was created): Registration, Inputs,
Devices, Media, Import, Groups, Slide Labels. Screens startup wording uses ProPresenter's
"Automatically enable screens at launch"; the Screens tab still contains fork-specific streaming
sections that ProPresenter does not have.

### Timers: DONE (first slice)

The Timers panel and its menu entry now use ProPresenter's words and controls where the fork's
timer data supports them:

- Presentation menu has `Timers` (label key `pp.timers`, `Ctrl+Shift+C`) after Previous Slide,
  separated from the clear commands. The handler (`pp_timers` in `menuClick.ts`) selects the
  `functions` drawer tab, sets its `timer` sub-tab, and opens the drawer if closed.
  `Ctrl+Shift+C` is bound in `shortcuts.ts` (`shiftCtrlKeys.c`).
- The panel (`Timers.svelte`) is titled `Timers`. Counter timers show a derived direction label
  (`Count Down` when start > end, `Count Up` when start < end), a `Start`/`Pause` button, an
  always-visible `Reset` button, and an `Allows Overrun` checkbox that toggles the timer's real
  `overflow` field. Group headings read `Countdown Timer` and `Countdown to a time`.
- Still unsupported in ProPresenter terms: the Timers panel is a bottom-drawer sub-tab
  (Functions > Timers), not a detached Timers window or a right-inspector panel; there is no
  explicit count-direction field (direction comes from start/end values); timer type selection
  (Countdown Timer / Countdown to a time / Elapsed), target time and duration editing, and
  Edit Timer Name remain in the timer edit popup rather than inline in the panel row. ProPresenter's
  per-timer overrun colour/flash controls also stay in the popup. The `event` and `pco_live`
  timer types have no ProPresenter timer counterpart.

### Timer model: countdown, countdown to time, elapsed

The fork's timer data (`Timer` in `src/types/Show.ts`) now carries ProPresenter's three timer
types as explicit optional fields alongside the legacy `counter` / `clock` / `event` /
`pco_live` values, so saved timers keep loading and running as before:

- `timerType?: "countdown" | "countdownToTime" | "elapsed"` (ProPresenter `timerConfiguration`
  oneof), `format?: "HH:MM:SS" | "MM:SS" | "HH:MM"` (`timerFormatString`),
  `duration?: number` (seconds, countdown) and `targetTime?: string` (`HH:MM` or `HH:MM:SS`,
  countdown to a time). Timers without `timerType` still resolve through the legacy fields.
- Math lives in `src/frontend/components/drawer/timers/timerMath.ts` (pure functions, covered by
  `timerMath.test.ts`): `secondsUntilTarget` returns seconds until the target clock time today
  (negative once passed), `getPpTimerSeconds` counts down a duration, counts down to a clock
  time, or uses the running value for elapsed, and `formatTimerSeconds` formats a value using
  the chosen `HH:MM:SS` / `MM:SS` / `HH:MM` format. `getCurrentTimerValue` uses it for typed
  timers, the tick loop (`timerTick.ts`) advances elapsed timers upward from zero, and the
  `Timer.svelte` renderer uses the chosen format when present.
- The timer edit popup offers ProPresenter's type picker on create (Countdown Timer, Countdown
  to a Time, Elapsed Time, plus the fork's event and PCO Live) and a Timer Type dropdown when
  editing. Countdown shows Duration (`pp.duration`), countdown to a time shows Target Time
  (`pp.target_time`), and all three show a Format dropdown (`pp.format`). The panel groups
  rows by type with `Countdown Timer`, `Countdown to a Time` and `Elapsed Time` headings and
  lets all three types start, pause and reset.

### Editor inspector: DONE (first slice)

The editor right inspector (`EditTools.svelte`) now exposes ProPresenter-style tabs over the
fork's real content. Existing tab ids are unchanged, so the template text/item modes and the
remove/disabled fallbacks keep working:

- `text` (label `Text`, or the selected item type such as `Media`): the element's own settings
  from `BoxStyle` (font family/colour/size, auto size, weight/style, alignment, spacing, line
  settings, list, outline, shadow, chords, scrolling, special actions, CSS, plus item-type
  settings for media, timers, clocks, etc.).
- `item` -> `Layout`: geometry and transform sections from `ItemStyle` (X/Y/width/height,
  opacity, rotation, flip, tilt, perspective).
- `shape` -> `Shape` (new tab, label key `pp.shape`): the element's box styling from
  `ItemStyle` (background colour, padding, corner radius, border, shadow, cutout, backdrop
  filters, CSS). It shares the item clipboard and reset actions, is disabled when the slide has
  no items and is hidden in template text mode.
- `slide` -> `Slide`: slide background colour/media and slide template for shows, template
  settings for templates, and the arrange-items list for shows, templates and overlays.
- `filters` -> `Filters`: slide background and backdrop filters (shows only).

Not wired, because the fork has no backing feature for them:

- The Presentation / Slide / Build top-level mode labels were skipped: there is no
  presentation-level inspector (show-level settings live elsewhere) and no transition/Build
  content in this panel.
- Presentation, Build, Prop, Mask and Theme Slide tabs.
- ProPresenter's Slide tab properties (Enabled, Hot Key, Label, Chord Chart, Media Action,
  Video Input Action) are not present; the fork's Slide tab only has background, template and
  item order.

### Slide properties: enabled, label, hot key, chord chart

The fork now models the four text/flag slide properties ProPresenter exposes on the Slide
inspector tab, as additive optional fields on `Slide` in `src/types/Show.ts` so saved shows
load unchanged:

- `disabled?: boolean` (ProPresenter `Enabled` inverted): the Slide inspector (`SlideStyle.svelte`)
  renders a `pp.slide_enabled` checkbox that is checked while the slide is enabled and writes
  `disabled = true` when unchecked, through the same `history({ id: "UPDATE", key: "slides",
  keys: [slideId], subkey })` path used for other slide properties. Disabled slides dim to 20%
  opacity in the slide list (`Slide.svelte` already styles `layoutSlide.disabled`) because
  `GetLayout` in `helpers/get.ts` folds `slide.disabled` into the layout slide data. Playback
  skips them: `helpers/shows.ts` folds `slide.disabled` into the layout ref data (parent and
  child slides), and `OutputHelper.slideCannotBeOutputted`, `startShow`, `getRefSlide` and
  `isGroupSlidesDisabled` in `helpers/showActions.ts` use the pure `isSlideActive` /
  `getPlayableSlideIndexes` helpers in `helpers/slideActivity.ts`. The legacy layout-level
  `disabled` flag (context menu toggle, ProPresenter import) is still honoured and both flags
  combine with OR. When every slide is disabled, `startShow` returns without starting and the
  next/previous loops return null instead of looping.
- `label?: string` (`pp.label` text input): stored as typed, not projected, and not yet shown
  in the slide list label (the list still uses group name and slide number).
- `hotKey?: string` (`pp.hot_key` text input, e.g. `F1` or `1`): stored as free text. It is not
  bound to the shortcut system yet, so pressing the key does not trigger the slide.
- `chordChart?: string` (`pp.chord_chart` textarea): stored as typed. It is not projected and
  not consumed by the chord display yet.

Still not wired from ProPresenter's Slide tab: Media Action, Video Input Action, and any
prop/announcement behaviour. Unit tests for the disabled filter live in
`src/frontend/components/helpers/slideActivity.test.ts`.

### Settings pages: backfill pass

Three ProPresenter pages that have real backing state in the fork are now wired into the
Settings window, placed in ProPresenter's order after Network and before Integrations:

- Devices (`devices`, label key `pp.devices`, component `tabs/Devices.svelte`): lists connected
  MIDI input and output devices read from `Main.GET_MIDI_INPUTS` and `Main.GET_MIDI_OUTPUTS`,
  selects the MIDI timecode input and output stored on the `timecode` store
  (`timecode.midiInput`, `timecode.midiOutput`), and lists actions with a MIDI binding from the
  `actions` store with the action `enabled` toggle that `midiInListen` respects.
- Media (`media`, label key `pp.media`, component `tabs/Media.svelte`): the global media settings
  from `special.autoLocateMedia` (Auto locate missing media files) and
  `special.clearMediaOnFinish` (Clear media when finished), previously only reachable from the
  media info drawer options. The media sync folder stays in Sync where it is managed with cloud
  sync.
- Import (`import`, label key `pp.import`, component `tabs/Import.svelte`): the PowerPoint
  presentation app choice stored in `special.presentationApp`, using the app list from
  `Main.SLIDESHOW_GET_APPS`. This is the only persisted import related setting in the fork.

Still unsupported, no page created:

- Registration: no license, seat, or account state exists in the settings store.
- Inputs: camera and screen capture inputs are configured per media item or stage layer, not in
  the settings store.
- Groups: group data (`groups`) is data store content and group management is already exposed
  from General through the Manage Groups popup; a separate page would duplicate it.
- Slide Labels: the only related store is `labelsDisabled`, which hides UI button labels globally
  and already lives in General; there is no per slide label list or slide list label setting.

### Canvas menu: Hide, Lock, Add Text

The canvas element context menu (`edit_box`) now has the remaining element flags and Add Text:

- `Item` in `src/types/Show.ts` has optional additive `hidden?: boolean` and `locked?: boolean`.
- `pp_add_text` (label `pp.add_text`, "Add Text") is the first item in `edit_box`. It calls the
  same `addItem("text")` path as the Add Text toolbar button, which inserts an empty text item at
  the default or likely free position and selects it. There is no click-position placement yet.
- `pp_hide_element` / `pp_unhide_element` (labels `pp.hide_item` / `pp.unhide_item`) set
  `hidden` true or false on the selected item(s) through `setEditItemsHidden`, which uses the
  same `getEditItems` / `saveEditItems` history path as Align and Distribute.
- `pp_lock_item` / `pp_unlock_item` (labels `pp.lock_item` / `pp.unlock_item`) set `locked` true
  or false through `setEditItemsLocked` on the same history path.
- `pp_show_hidden_items` (label `pp.show_hidden_items`, "Show Hidden Items") toggles
  `special.showHiddenItems`; `ContextItem.svelte` shows the item checked while it is on.

What is enforced:

- Hidden items are skipped by `shouldItemBeShown` in `itemHelpers.ts`, which is the render gate
  for output (`SlideContent.svelte`, `Overlay.svelte`), thumbnails (`Slide.svelte`) and stage
  (`StageLayout.svelte`, `StageSlide.svelte`). `filterHiddenItems` in `itemVisibility.ts` is the
  pure filter used to skip hidden items during output auto-size precompute and is unit tested in
  `itemVisibility.test.ts`.
- On the edit canvas (`Editbox.svelte`) hidden items stay selectable and render as a dashed
  ghost at 30% opacity (60% when Show Hidden Items is on).
- Locked items show a lock badge on the edit canvas and hide their movebox handles. The
  `Editbox.svelte` mousedown handler returns before setting drag state, `Snaplines.svelte`
  also refuses to move locked items, shape-outside drag is disabled, cropping and text editing
  are disabled, and arrow-key movement in `EditTools.svelte` skips locked items.

What is not enforced or not wired:

- Lock does not stop Delete or Cut from the context menu or keyboard, does not block style or
  geometry edits made through the EditTools inputs other than arrow keys, and does not block
  reordering from the arrange-items list.
- Add Text does not place the new item at the pointer location.
- Edit Text in Overlay Mode, Edit Media and Make Editable are still skipped because the fork
  has no backing overlay-mode text editor, no item-level media editor route from the canvas
  menu, and no editable-item permission model.
- Thumbnails skip hidden items entirely rather than showing them ghosted.
- Hide and Lock are item properties only; they are not ProPresenter build or slide-lock
  semantics, and hiding an item does not create a reveal step.

### Slide hot keys and labels: bound

The `hotKey` and `label` fields added by the Slide properties pass are now wired up:

- Bound hot keys: `matchSlideHotKey` in `src/frontend/utils/hotkeyMatch.ts` is called from the
  `keydown` handler in `src/frontend/utils/shortcuts.ts`. When a keyboard event matches a slide
  hot key in the active show's layout, the handler prevents the default action, selects that
  slide with `setOutput("slide", ...)`, and runs `updateOut` with the same layout ref the slide
  list uses. The existing Ctrl, Ctrl+Shift and Alt shortcuts keep priority; slide hot keys are
  checked after them. Nothing happens when no show is open, when output is locked, or when the
  event target is an input, textarea or contenteditable element.
- Parsing rules: `parseHotKey` accepts `F1` to `F24`, digits `0` to `9`, single letters and
  other single characters, with optional `Ctrl` (or `Control`), `Alt` (or `Option`) and `Shift`
  prefixes in any order. Matching is case insensitive for letters and function keys. Every
  modifier must match exactly, and Meta is treated as Ctrl. Unparseable strings are ignored.
- Labels and badges: `src/frontend/components/slide/Slide.svelte` shows `slide.label` as a small
  caption and `slide.hotKey` as a compact monospace badge in the slide list label row when set.
  Both use existing theme variables and are display only.

Unit tests in `hotkeyMatch.test.ts` cover parsing, modifiers, editable targets, unparseable hot
keys and index matching.

Unverified:

- Actual key delivery from the Electron main window and output windows was not exercised in a
  running app; only the pure matcher and the static build checks were run.
- Duplicate hot keys resolve to the first matching slide in layout order; ProPresenter conflict
  handling and assignment UI are not implemented.
- Hot keys on disabled or hidden slides are not filtered out here; disabled slide playback
  semantics are separate.
- Label and badge layout at very narrow columns was not visually checked.
- Modifier names such as Cmd or Command, and multi character key names such as Space or Enter,
  are not parsed.

### Presentation (song) metadata tab

The editor right inspector (`EditTools.svelte`) has a new `presentation` tab (label key
`pp.presentation`, icon `info`) rendered by `src/frontend/components/edit/tools/PresentationStyle.svelte`.
It edits the ProPresenter `Presentation` song metadata on the open show. The tab is disabled and
skipped when no show is open (no `activeShow` id) or while editing a template or overlay.

Fields, all stored as optional additive string properties on `Show` in `src/types/Show.ts`, so
saved shows without them load unchanged:

- `songTitle` (`pp.song_title`, "Song Title"): ProPresenter `ccli.song_title`.
- `songAuthor` (`pp.song_author`, "Song Author"): ProPresenter `ccli.author`.
- `songCredits` (`pp.song_credits`, "Credits"): ProPresenter `ccli.artist_credits`.
- `songPublisher` (`pp.song_publisher`, "Publisher"): ProPresenter `ccli.publisher`.
- `songCopyrightYear` (`pp.song_copyright_year`, "Copyright Year"): ProPresenter `ccli.copyright_year`.
- `ccliNumber` (`pp.ccli_song_number`, "CCLI Song Number"): ProPresenter `ccli.song_number`.
- `musicKey` (`pp.music_key`, "Music Key"): ProPresenter `music_key` (`Presentation.Music` user key as fallback on import).

Each input writes through the normal history helper on `location: { page: "edit", id: "show_key" }`
with `key: <show field>` and `data: <value>` (the same `UPDATE` / `show_key` path used by
`Metadata.svelte` and `Rename.svelte`), so every edit is undoable and marks the show modified via
the `show_key` updater. Fields read only from the new top-level `Show` properties; nothing here is
projected or substituted.

The ProPresenter importer (`src/frontend/converters/propresenter.ts`, `buildPresentationMetadata`)
now fills these fields from the same `Presentation.CCLI` / `music_key` source it already used for
`show.meta`, so imported songs show their metadata in the tab. Existing `show.meta` keys are
unchanged.

Existing `Show.meta` already covers the same values (title, author, publisher, year, CCLI, and a
`key` slot) for the show tools Metadata panel, and notes live on `Layout.notes` and `Slide.notes`
while `chordChart` lives on `Slide`, so no duplicate notes or chord chart fields were added to
`Show`.

Still not done:

- No CCLI/display output: these fields are not part of any output, stage, or metadata slide
  template yet, and ProPresenter's `ccli.display` toggle has no equivalent.
- `musicKey` is not consumed by the chord transpose or chord display features.
- No autofill from show name or quick access number in this tab (the show tools Metadata panel has
  that separately), and no CCLI number validation or formatting.
- Presentation-level `notes` and `chord_chart` from `presentation.proto` are not added to `Show`;
  notes remain per layout/slide and chord chart per slide.

## 9. Parity backlog (open items, as of 2026-12-18)

Researched in the ProPresenter binaries and still open in Grace City Presenter:

- **Cue Resize >** (ProPresenter: `ResizeToScreenCommand`, `ResizeToScreenDialog`, `Resize`,
  `ResizeMap` in Pro.DO). ProPresenter resizes a presentation to a screen resolution with a
  confirmation dialog. The fork has no per-show slide resolution that the renderer reads
  (`Slide.settings.resolution` is only used by slide styles and stage layouts), so wiring this
  menu now would be a dead control. Needs a real per-presentation canvas size first.
- **Reflow** (ProPresenter: Reflow Editor view, `ReflowTextList`, `ReflowTextRow`,
  `ReflowMenuItemClick`, `ReflowEditor`, reflow row capacity and text zoom). Partially wired:
  the cue list context menu now has a Reflow action (`pp.reflow`) that re-splits a
  presentation's plain text across slides with `formatText` using the Max lines per slide
  (`split_lines`) setting, with undo through `history`. ProPresenter's full Reflow Editor
  view (multi-slide text list editing with row capacity and zoom) is still not built.
- **Mask tab / element mask style** (`MaskStyleFieldNumber`, `MaskUuidFieldNumber` in
  Pro.SerializationInterop). Partially wired: an element mask style (None, Circle, Ellipse,
  Rounded) is stored on `Item.maskStyle` and rendered in the output and on the edit canvas,
  editable from the Text inspector tab for non-text items (see "Element masks"). ProPresenter
  custom mask UUID shapes (`MaskUuidFieldNumber`) are still not supported because the fork has
  no ProPresenter mask library.
- **Edit Media, Edit Text in Overlay Mode, Make Editable** (canvas menu). No backing feature.
- **Presentation inspector mode** at the top of the editor (ProPresenter Presentation / Slide /
  Build modes). Song metadata is now in the Presentation tab of the inspector; top-level mode
  switching is not modelled.
- **Settings pages**: Registration, Inputs, Groups, Slide Labels (reasons recorded in the
  settings backfill section).
- **Runtime verification**: every slice so far is verified by vitest and svelte-check only.
  The next build install on the church PC must click through each new surface (menu bar,
  cue menu, settings pages, timers, inspector tabs, slide badges and hot keys, element
  Hide/Lock/Add Text) before any of it is called done.
- **CCLI fields in output**: song metadata is stored and imported, but nothing projects it yet.
- **Per-slide transition controls**: type and duration for text and media transitions are now wired in the Slide tab (see "Slide transition controls"). Easing and specific In/Out/Between/direction fields remain popup-only and are still open for the inspector.

### Builds: step model and Build tab

Wired in this slice:

- `Item.build` (1-based step; absent or 0 shows with the slide) and `Item.buildType`
  (`"appear" | "fade"`) are optional additive fields on `Item`, so old shows load unchanged.
- `src/frontend/components/helpers/itemBuilds.ts` exports `getBuildStep`, `maxBuildStep`,
  `isItemVisibleAtStep`, and `itemsVisibleAtStep`. Hidden items never show. Covered by
  `itemBuilds.test.ts`.
- Output stepping: in `OutputHelper.getNextSlide`, when the current slide still has build
  steps left (`buildStep < maxBuildStep`) Next stays on the slide and increments
  `OutSlide.buildStep`; previous decrements that step first. Moving to another slide,
  playFirst/playLast, project changes, or clear omit `buildStep`, so the new slide starts at
  0. Slides with no build steps behave exactly as before.
- Rendering: `SlideContent.svelte` filters items through `isItemVisibleAtStep` using the
  current `OutSlide.buildStep`.
- Inspector: new `Build` tab (`pp.build`) in `EditTools.svelte` backed by
  `tools/BuildStyle.svelte`. It lists the slide items in order with a step number input
  (0 = with slide) and an Appear/Fade select, uses the same history update path as other
  item properties so undo works, and shows the current max step. The tab is show-only and
  the controls are disabled without a slide.

Unverified and limits:

- Runtime not clicked through in the built app; verified by vitest (430 passed, 10 skipped)
  and svelte-check (210 errors, matching the pre-existing baseline) only.
- Fade is accepted as a build type but reveals instantly; no CSS fade animation is applied.
- Interaction between build steps and line reveal, click reveal, or style line splitting on
  the same slide is untested; line and click reveal resolve before build steps advance.
- Stage/live views and the ProPresenter importer do not yet read or write build data.

### Slide transition controls

Wired in the Slide inspector tab (`src/frontend/components/edit/tools/SlideStyle.svelte`):

- A Transition section with two enable checkboxes: Slide transition (`slide.transition`) and Media transition (`slide.mediaTransition`). Enabling creates a default `Transition` (text: fade, 500 ms, sine; media: fade, 800 ms, sine) matching the global transition popup; disabling writes `undefined` to clear the field.
- When enabled, each transition exposes a Type dropdown covering every `TransitionType` value (none, fade, blur, spin, scale, slide, crossfade, fly) with translated labels, and a Duration input in seconds (stored in milliseconds, 0 to 20 s, step 0.1). Easing and specific in/out/between/direction fields remain in the existing selection Transition popup and are not duplicated here.
- The controls update through the same `history({ id: "UPDATE", key: "slides", keys: [slideId], subkey ... })` path as the Enabled, Label, Hot Key, and Chord Chart fields, so undo/redo works. They are disabled when there is no slide or no active show.
- `src/frontend/components/helpers/slideTransitions.ts` holds the type list, label keys, defaults, and pure `normalizeTransition`, `createSlideTransition`, and `updateSlideTransition` helpers, covered by `slideTransitions.test.ts`.
- Labels were added under `pp` in `public/lang/en.json` (`transition`, `slide_transition`, `media_transition`, `transition_type`, `transition_crossfade`, `transition_fly`).

What the fields actually drive (verified in code):

- `getOutputTransitions` in `src/frontend/components/helpers/output.ts` uses `slide.transition` as the `text` transition and `slide.mediaTransition` as the `media` transition only when their `type` is truthy; otherwise it falls back to the style transition, then the global transition data.
- `transitions.text` from `slide.transition` is passed as `actualTextTransition` to `SlideContent.svelte`, where it runs the incoming/outgoing item transition for the slide's text and other items (`SlideItemTransition`), and is also used for the metadata overlay and attribution string. It is the slide content transition, not a background wipe.
- `transitions.media` from `slide.mediaTransition` is passed to `Background.svelte` and `BackgroundMedia.svelte`, used for Zoomed `backgroundDuration`, and passed as `slideMediaTransition` to `PdfOutput.svelte`. It affects background/media layer transitions, not the text items.
- `getCurrentMediaTransition` in output.ts reads `slide.mediaTransition` but has no live callers (only a commented call), so it does not affect video playback today; `videoPlayer.ts` reads the global `transitionData.media` instead.

Unverified and limits:

- Not clicked through in the built app; verified only by vitest (436 passed, 10 skipped) and svelte-check (210 errors, the pre-existing baseline) plus code reading.
- Easing, fade-in offset, specific In/Out/Between transitions, and slide direction are not exposed in the Slide tab; the existing Transition popup still edits them.
- Crossfade and fly are offered because they exist in `TransitionType` and in the transition map, but no global popup option or UI test exercises them for slide transitions.

### Element masks

Wired in this slice:

- `Item.maskStyle?: "none" | "circle" | "ellipse" | "rounded"` (type alias `ItemMaskStyle`) is an
  optional additive field on `Item` in `src/types/Show.ts`, so old shows load unchanged and the
  default (absent) behaves like `none`. It maps to ProPresenter's element mask style
  (`MaskStyleFieldNumber` in Pro.SerializationInterop); `MaskUuidFieldNumber` custom masks are
  not modelled.
- `src/frontend/components/helpers/itemMask.ts` holds the pure helpers: `getMaskCss(style)`
  returns a CSS style object (`circle` and `ellipse` produce `clip-path: circle(50% at 50% 50%)`
  and `clip-path: ellipse(50% 50% at 50% 50%)`, `rounded` produces `border-radius: 12%`, and
  `none` / absent / unknown return `{}`), `isMasked(style)` tells whether a style changes
  rendering, and `getMaskStyleString(style)` serializes the same declarations for inline style
  attributes. `ITEM_MASK_STYLES` lists the four inspector options. Covered by
  `itemMask.test.ts`.
- Output rendering: `SlideContent.svelte` renders every item through `Textbox.svelte`, whose
  `.item` wrapper is the element that `SlideItems` (media, image, camera, shape-style boxes,
  etc.) fills. `Textbox.svelte` appends `getMaskStyleString(item.maskStyle)` to that wrapper's
  inline style for any item whose type is not `text`, so image, media, camera, table and other
  non-text items clip to the mask in outputs, previews, and the center preview. Text items are
  never masked.
- Editor canvas: `Editbox.svelte` appends the same mask string to its `.editItem` wrapper for
  non-text items (not in `plain` mode), so the mask is visible while editing and in the
  selected-item outline box.
- Inspector: `tools/MaskStyle.svelte` adds a `Mask` section at the bottom of the Text (element)
  inspector tab, shown only for non-text items. A dropdown offers None, Circle, Ellipse, Rounded
  (`pp.mask*` labels in `public/lang/en.json`). Selecting a shape writes `maskStyle` through
  `history`, using `setItems` for show slides and `UPDATE` for overlay/template items, so undo
  works. Selecting None writes `undefined` to keep the show clean.

Unverified and limits:

- Not clicked through in the built app; verified only by vitest (see run below) and svelte-check
  plus code reading.
- ProPresenter custom mask UUID shapes (`MaskUuidFieldNumber`) are not supported: the fork has
  no ProPresenter mask library, so only the four built-in shapes exist.
- Stage/live views, slide list thumbnails, the ProPresenter importer, and style copy/paste do
  not read or write `maskStyle` yet.
- `border-radius: 12%` is a fixed approximation of ProPresenter's rounded mask; there is no
  radius control.

### Reflow

Wired the ProPresenter cue list Reflow entry (`pp.reflow`, shown after Edit in the
`project_show` cue context menu). It resolves the presentation cue under the cursor when its
show exists, otherwise the active show, reads the show's plain text with `getPlainEditorText`,
rebuilds the text blocks to the Max lines per slide limit (`split_lines` / `splitLines` store)
and passes the reflowed text to `formatText`, so the existing slide matching, styles and
children handling re-split the text across slides. `formatText` writes through `history`
(UPDATE), so Ctrl+Z undoes the reflow the same way it undoes `set_plain_text`. The action
no-ops without an error when there is no show, no text, or nothing exceeds the line limit
(`hasReflowableText` in `src/frontend/components/helpers/reflowText.ts`).

ProPresenter's full Reflow Editor view (multi-slide text list editing with row capacity and
zoom) is still not built; only the right-click reflow action on a presentation cue is wired.

Unverified and limits:

- Not clicked through in the built app; verified by vitest and svelte-check plus code reading.
- Only the Max lines per slide (split_lines) setting is applied on reflow. The ProPresenter
  Reflow menu style commands (Bold, Italic, Underline, Strikethrough, Bigger, Smaller) are
  not part of this action.

### Importer mappings for parity fields

The ProPresenter converter (`src/frontend/converters/propresenter.ts`) now fills the fork fields added
for parity, using only fields present in the decoded `public/proto/*.proto` objects. Pure mappers live
in `src/frontend/converters/propresenterFields.ts` and are covered by
`src/frontend/converters/propresenterFields.test.ts`.

- Build step: source `Slide.Element.build_in` (`start`), ordered by `Slide.element_build_order`
  (element array order when absent); mapped to `Item.build` for text, media and shape items. Rule:
  elements with no `build_in` or `start = START_WITH_SLIDE` (3) are visible with the slide and keep no
  build step; the remaining elements get consecutive steps starting at 1 in build order, with
  `START_WITH_PREVIOUS` (1) sharing the previous step and `START_ON_CLICK` (0, the proto3 default) /
  `START_AFTER_PREVIOUS` (2) opening the next step.
- Build type: source `Slide.Element.build_in.transition` (effect or positive duration); mapped to
  `Item.buildType` as `"fade"` when the build carries a transition, else `"appear"`.
- Slide enabled/disabled: source `Cue.isEnabled` (inverted); mapped to `Slide.disabled` and the layout
  slide's legacy `disabled` flag.
- Slide hot key: source `Cue.hot_key.code` (`rv.data.HotKey.KeyCode`: letters, digits, keypad, F1 to
  F20); mapped to `Slide.hotKey` as free text (`A`, `1`, `F5`). `control_identifier` is ignored because
  its meaning is not a display key label. Unmapped key codes are skipped.
- Slide transition: source `PresentationSlide.transition` (`duration` in seconds, `effect.name` /
  `renderId`); mapped to `Slide.transition` and the layout slide's `transition`. Duration converts to
  milliseconds, easing defaults to `sine`, and the effect text maps to the fork `TransitionType`
  (blur, crossfade, fly, spin, scale, slide, none; dissolve/fade and unknown names fall back to fade).
- Media transition: source `Action.media.transition` on the cue's media action; mapped to
  `Slide.mediaTransition` and the layout slide's `mediaTransition` with the same transition mapper
  (800 ms fallback).
- Slide label: skipped. `Cue`, `PresentationSlide` and `Slide` in the decoded proto carry no label
  field, even though the DLL property names mention one.
- Slide chord chart: skipped. `PresentationSlide.chord_chart` is an `rv.data.URL` asset reference, not
  inline chord text, so writing its path into `Slide.chordChart` would be wrong.
- Element mask style: skipped. The decoded `Graphics.Element` only carries a `text_line_mask` oneof
  (text line fill mask) and `hidden`; it has no element mask style enum corresponding to
  `Item.maskStyle` (`none`, `circle`, `ellipse`, `rounded`), and custom mask UUID shapes have no fork
  library.

### Reflow Editor view

Built a Reflow Editor popup for the active show, opened with the Reflow Editor button
(`pp.reflow_editor`) in the edit header (`EditHeader.svelte`).

- `src/frontend/components/helpers/reflowEditor.ts` holds the pure helpers: `parseBlocks` and
  `serializeBlocks` convert editor plain text (blank-line separated blocks, optional `[Group]`
  header line, `[#n]` textbox markers kept as rows) to and from slide blocks; `splitRows` moves a
  row and every row after it in the same block into a new block inserted after it, keeping the
  group header on the first block; `mergeGroups` appends a group's rows to the previous group and
  drops the merged group. Covered by `reflowEditor.test.ts` (13 cases).
- `src/frontend/components/main/popups/ReflowEditor.svelte` (registered as popup
  `reflow_editor` in `src/frontend/utils/popup.ts` and `src/types/Main.ts`) reads the show text
  with `getPlainEditorText`, renders a scrollable list grouped by slide with one group header per
  slide (slide number plus group name when present), and shows each row with a Split here button
  (disabled on the first row) and a Merge with previous slide button on every group after the
  first. Both actions serialize the edited blocks and call `formatText(text, showId)`, so the
  write-back and Ctrl+Z undo go through the same `history` UPDATE path as the plain text editor
  and the cue Reflow action. The view reloads from the show after each change.
- Labels added under `pp` in `public/lang/en.json`: `reflow_editor`, `reflow_split_here`,
  `reflow_merge_previous`, `reflow_slide`, `reflow_no_rows`, `reflow_empty`.

Still missing compared with ProPresenter's Reflow Editor:

- Row capacity per slide (the editor does not display or enforce a max row count or capacity
  indicator).
- Text zoom in the row list.
- Drag to move rows between slides or reorder them (only Split here and Merge with previous slide
  exist).

Unverified and limits:

- Not clicked through in the built app; verified by vitest and svelte-check plus code reading.
- Undo and write-back rely on `formatText`; it re-matches and recreates slides when block text
  changes, so slide IDs and per-slide style carryover for split or merged slides follow the
  existing `formatText` behavior rather than a dedicated reflow transaction.

## 10. Live verification on the church PC (1.6.14 and 1.6.15, 2026-12-19)

Both builds were installed over ssh and driven over a tunnelled CDP port with Playwright attached to the operator window.

- 1.6.14: menu bar (File, Edit, Presentation, View, Help) renders. Edit mode shows the slide list, canvas and right inspector. The Text, Layout and Shape tabs are visible; Slide, Build, Presentation and Filters sit behind the tab bar's "More options" menu because the panel is narrow. Slide tab shows Enabled, Label, Hot Key, Chord Chart, Slide transition, Media transition. Setting Label "Welcome" and Hot Key "F2" on a slide shows both badges on its thumbnail. Build tab lists every item with Build Step and Build Type; setting step 1 on the Ways to Give title hid that title at build step 0 on the output window, Next revealed it, and the next Next advanced the show to 8/10. That proves the item build stepping path in OutputHelper runs end to end. A slide hot key bound to K jumped the output from slide 8 to the bound slide while in Edit and while in Show.
- 1.6.14 was cut before the importer mappings and the Reflow Editor, so neither was in the installed build. 1.6.15 was cut from the branch head and installed; the Reflow Editor button appears in the editor header, opens a modal titled Reflow Editor listing slide groups with Split here and Merge with previous slide rows. The rows come from the editor plain text blocks, so a slide with several text boxes produces several blocks; group headers and the first row Split here are disabled as designed. Not yet exercised: applying a split or merge, then checking the edited slides on the canvas.
- Driving notes: eval .click() on a button works where synthetic mouse clicks did not register; the Next slide button's data-title begins "Next slide [", while "Next slide timer" sorts earlier in the DOM, so prefix matching clicks the timer popup instead; the output lock (Ctrl+L) silently disables Next, Clear all and slide hot keys and its label reads "Unlock output [Ctrl+L]" while locked; the output windows are separate CDP targets, and the operator window is the one whose body text is longest.

### Disabled slides

- Slide hot keys skip slides with `disabled: true`. `matchSlideHotKey` returns -1 for a disabled slide even when its hot key matches, and `getActiveShowSlides` marks a slide disabled when either the Slide inspector Enabled toggle or the layout cue is off, so a hot key never jumps to a disabled slide.
- Editor and Show slide thumbnails now dim disabled slides to opacity 0.45 and show a small Disabled badge. The check reads both `slide.disabled` and `layoutSlide.disabled`, so toggling Enabled in the Slide inspector updates the list immediately. Hit target and enabled slides are unchanged.

### Stage and thumbnail rendering of masks and builds

Audit of the operator stage, the external stage server app, and slide thumbnails:

- Operator stage view (`src/frontend/components/stage/Stagebox.svelte`, used by `StageSlide.svelte` and `StageLayout.svelte`): text items render through the shared `slide/Textbox.svelte`, so non-text slide items shown through `SlideText` already clip to `Item.maskStyle`. Typed stage items (media, icon, table, and so on) rendered directly through `SlideItems.svelte` bypass `Textbox`, so that branch is now wrapped in a full-size div carrying `getMaskStyleString(item.maskStyle)` for non-text types. `StageItem` in `src/types/Stage.ts` does not define `maskStyle`; the stage item wiring is latent support for items that carry the field.
- External stage server (`src/server/stage`): a separate Svelte bundle with its own `Stagebox.svelte`, `Textbox.svelte`, and `SlideText.svelte`. It only imports types from `src/types` and uses `src/server/common/util`, so it does not import the frontend helper. Added a small server duplicate at `src/server/common/util/itemMask.ts` with the same shapes (`circle` and `ellipse` clip paths, `rounded` `border-radius: 12%`). Server `Stagebox.svelte` wraps its direct `media` branch with the mask string, and server `Textbox.svelte` appends the mask string to its root `.item` wrapper for non-text types, matching the frontend `Textbox` rule that text items are never masked. `slide_text` on the external stage flows through server `SlideText.svelte` into that `Textbox`.
- Slide thumbnails: frontend `src/frontend/components/slide/Slide.svelte` (the show/editor slide list) already renders every item through the shared `Textbox.svelte`, so masks already showed in thumbnails. The remote server's slide list (`src/server/remote/components/show/ShowSlide.svelte`) and live preview (`Slide.svelte`) use their own `Textbox.svelte`, which did not apply masks; that `Textbox` now appends `getMaskStyleString(item.maskStyle)` for non-text items using the server helper.
- Build steps: the output object sent to the stage (via `receiveSTAGE.OUT` and an `out.slide` produced by `OutputHelper.getNextSlide`/`getPreviousSlide`) includes `buildStep`. Both `src/frontend/components/stage/items/SlideText.svelte` and `src/server/stage/items/SlideText.svelte` now filter their slide items with `isItemVisibleAtStep(item, currentSlide?.buildStep)` when `slideOffset === 0`, mirroring `SlideContent.svelte`; next/previous stage previews (`slideOffset !== 0`) still show all items. The server gets a duplicate `src/server/common/util/itemBuilds.ts`. Stage layout items have no build field, so stage item builds are unaffected.
- Disabled slides and hidden items: existing stage code still skips disabled stage layouts (`receiveSTAGE.LAYOUT` and the client `LAYOUT` receiver) and checks `shouldItemBeShown` on stage items; the build filter on the current slide now also drops `item.hidden` slide items, matching the output. Next/previous previews and full-slide previews are unchanged. No new visibility rules were invented.

Unverified and limits:

- Not exercised in the built app; verified with vitest, svelte-check, and code reading only. The server helper duplicates are covered indirectly by the frontend `itemMask.test.ts` and `itemBuilds.test.ts` behavior, not by separate server tests.
- The remote slide list does not filter by `buildStep`; remote thumbnails continue to show all items in a slide.
- `StageItem.maskStyle` is still not settable from the stage inspector, so mask rendering on stage layout items only applies when such a value is present in the stage layout data.

### Remote viewer builds

- The app side `src/frontend/utils/remoteTalk.ts` now forwards `out.slide.buildStep` (default 0) in the `OUT` payload sent to the remote server, alongside `slide`, `layout` and `styleRes`. Before this, the remote payload omitted the build step even though the output object carried it for the stage.
- The remote server stores it as `outBuildStep` in `src/server/remote/util/stores.ts`, set by `src/server/remote/util/receiver.ts` on every `OUT` message (including the `temp` scripture path, and reset to 0 on clear).
- `src/server/remote/components/show/Slide.svelte` filters its items with `isItemVisibleAtStep(item, $outBuildStep)` only when the rendered slide is the current output slide (`outSlide` prop equals the `outSlide` store). Next and previous previews and the slide list thumbnails (`ShowSlide.svelte`) stay unfiltered so they show the whole slide like the stage previews.
- Mask rendering in the remote viewer was checked: `src/server/remote/components/show/Textbox.svelte` already appends `getMaskStyleString(item.maskStyle)` for non-text items, so no change was needed there.

Unverified and limits:

- Not exercised in the built app; verified with vitest, svelte-check, and code reading only.
- Remote thumbnails still show all items in a slide, including items hidden until a later build step.
