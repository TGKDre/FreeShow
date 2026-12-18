// ProPresenter's Slide inspector has an "Enabled" checkbox. The fork stores the inverted value,
// disabled === true, on the slide. Slides saved before the field existed have no flag and stay
// active, so playback and the slide list behave exactly as before for them.

type Disableable = { disabled?: boolean } | null | undefined

/** A slide is playable unless it is explicitly disabled. */
export function isSlideActive(slide: Disableable): boolean {
    return slide?.disabled !== true
}

/**
 * Indexes of the slides that playback may visit, in order.
 * Returns an empty list when every slide is disabled, so callers can bail out safely at the
 * first/last slide edges instead of looping forever.
 */
export function getPlayableSlideIndexes(slides: Disableable[] = []): number[] {
    const indexes: number[] = []
    slides.forEach((slide, index) => {
        if (isSlideActive(slide)) indexes.push(index)
    })
    return indexes
}
