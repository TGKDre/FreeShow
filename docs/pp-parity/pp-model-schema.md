# ProPresenter data model recovered from the installed binaries

Source: `ProCore.dll` (embedded `FileDescriptorProto` blobs) plus the managed assemblies in the same
folder (`Pro.SerializationInterop.dll`, `Pro.Entity.dll`, `Pro.DO.dll`, `ProPresenter.dll`,
`Pro.CoreApplication.dll`). Field names below are from the generated .NET property/backing-field
names in `Pro.SerializationInterop.dll` and the `FieldNumber` accessors, cross-checked against the
protobuf descriptors in `ProCore.dll`.

## Presentation (presentation.proto)

`Presentation` fields: `application_info=1, uuid=2, name=3, last_date_used=4, last_modified_date=5,
category=6, notes=7, background=8, chord_chart=9, selected_arrangement=10, arrangements=11,
cue_groups=12, cues=13, ccli=14, bible_reference=15, timeline=17, transition=18,
content_destination=19, slide_show_duration=20, multi_tracks_licensing=21, music_key=22, music=23`.

- `Presentation.Arrangement { uuid=1, name=2, group_identifiers=3 }`.
- `Presentation.CueGroup { group=1, cue_identifiers=2 }`.
- `Presentation.Timeline { cues=1, duration=5, loop=6, audio_action=8, timecode_enable=9,
  timecode_offset=10, cues_v2=11 }`; `Timeline.Cue { trigger_time=1, cue_id=2, name=3, action=4 }`.
- `Presentation.CCLI`: author, artist_credits, song_title, publisher, copyright_year, song_number,
  display, album, artwork.
- `Presentation.Music`: original_music_key, user_music_key, original, user.

## Playlist cue (Pro.SerializationInterop / Pro.Entity)

The generated playlist-item class carries these fields the fork's cue ref does not have yet:

- `hidden_` / `IsHidden` (field `IsHiddenFieldNumber`) and `isHiddenInPreview_` / `IsHiddenInPreview`:
  the ProPresenter cue menu item "Hide Item".
- `destinationGroupId_` / `DestinationGroupIdFieldNumber` and `destinationGroup_` /
  `DestinationGroupFieldNumber`: the cue menu item "Destination".
- `linkDisabled_` / `LinkDisabledFieldNumber`: link state for a cue that points at a live item.
- `playlistItemUuid_`, `playlistItemSource_`.
- `resizeTarget` / `ResizeMap` exist in `Pro.DO.dll`; reflow state lives in the workspace
  (`reflowEditor`, `reflowTargetCue` string names in `ProPresenter.dll`, `ReflowEditorFieldNumber`).

## Slide and slide elements

- `Slide` (from `proApiV1Presentation.proto` and serialization names): `enabled`, `hotKey_` /
  `hotKeys_` / `HotKeyFieldNumber` / `HotKeysFieldNumber`, `label`, `chordChart_` / `chordPro_` /
  `chordProChart_`, `disabled`, `hiddenClearGroup`, and `isHidden` on slide elements
  (`IsHiddenFieldNumber`).
- Slide notes: `PresentationSlide.Notes { rtf_data=1, attributes=2 }`; slide `chord_chart=4`,
  `transition=5`.
- Element-level masks exist: `elementMask`, `maskElement`, `maskForced`, `MaskElementProperty`,
  `HiddenUntilActivated` (Pro.Editor.dll).

## Masks and props

- `ProMask` with `maskStyle_` (solid/line fill, `LineFillMask`, `LineMaskStyle`, `TextLineMask`),
  `maskUuid_`, `activeMaskUuid_`; `API_v1_Masks_Request/Response`; layer type enum in
  `proApiV1Masks.proto`.
- Audience looks: `ProAudienceLook` per-screen flags `props_enabled=2, live_video_enabled=3,
  presentation_background_enabled=4, presentation_foreground_enabled=7, mask_uuid=8,
  announcements_enabled=9, props_layer_enabled=10, messages_layer_enabled=11`.
- Props: `PropDocument.prop_collections[]` each with `uuid`, `name`, `items[].prop_cue_uuid`,
  `single_prop_enabled`; `API_v1_Prop` request/response models in `proApiV1Prop.proto`.

## Timers

- `TimersDocument` (Pro.CoreApplication.dll) holds `timers_`; each timer has `timerUuid_`,
  `timerName_`, `timerType_`, `timerConfiguration_` (oneof: `TimerTypeCountdown`,
  `TimerTypeCountdownToTime`, `TimerTypeElapsedTime`), `timerFormat_`, `timerFormatString_`,
  `timerAction_`, `timerVisibility_`, `timerIdentification_`.
- API models (`proApiV1Timer.proto`): `API_v1_Timer { uuid, name, type, format, value }`,
  `API_v1_TimerValue`, `API_v1_TimerFormat`; `API_v1_Timer_Countdown { duration }`,
  `API_v1_Timer_Elapsed { start_time, end_time, has_end_time }`.

## Settings

- `SettingsDocument` in `propresenter.proto` holds only `labels` (`rep Action.Label labels = 2`).
  App preferences are serialized separately (`preferences.proto`, `Preferences` message with
  8 fields) and the workspace/screen arrangement lives in `proworkspace.proto`
  (`ProPresenterWorkspace`).

## What this means for the fork

| ProPresenter field | Where it belongs in FreeShow |
| --- | --- |
| cue `hidden` / `isHiddenInPreview` | `ProjectShowRef.hidden` (skip when advancing unless "show hidden" is on) |
| cue `destinationGroupId` | `ProjectShowRef.destination` (output/screen group id, informational until multi-screen routing) |
| cue `linkDisabled` | `ProjectShowRef.linkDisabled` |
| slide `enabled`, `hotKey`, `chordChart`, `mediaAction` | `Slide` extras; only `enabled`/`hotKey` have UI backing today |
| element `isHidden`, `maskStyle` | `Item.hidden`, `Item.mask` |
| timer type oneof + format string | `Timer` item: `type: "countdown" | "countdownToTime" | "elapsed"`, `format` |
| props collection | separate overlay collection, not an item property |
