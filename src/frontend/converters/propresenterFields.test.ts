import { describe, expect, it } from "vitest"
import { getElementBuildProps, getProSlideFields, mapProHotKey, mapProTransition } from "./propresenterFields"

const uuid = (string: string) => ({ string })
const element = (id: string) => ({ element: { uuid: uuid(id) } })

describe("getElementBuildProps", () => {
    it("keeps with-slide and buildless elements at step 0 and numbers the rest", () => {
        const elements = [
            { ...element("a"), buildIn: { start: 3 } },
            { ...element("b"), buildIn: { start: 0, transition: { duration: 0.4, effect: { name: "Dissolve" } } } },
            { ...element("c"), buildIn: { start: 1 } },
            { ...element("d"), buildIn: { start: 2 } },
            element("e")
        ]
        const props = getElementBuildProps(elements, ["a", "b", "c", "d", "e"].map(uuid))

        expect(props.has(0)).toBe(false)
        expect(props.has(4)).toBe(false)
        expect(props.get(1)).toEqual({ build: 1, buildType: "fade" })
        expect(props.get(2)).toEqual({ build: 1, buildType: "appear" })
        expect(props.get(3)).toEqual({ build: 2, buildType: "appear" })
    })

    it("follows elementBuildOrder over element array order", () => {
        const elements = [{ ...element("first"), buildIn: { start: 0 } }, { ...element("second"), buildIn: { start: 0 } }]
        const props = getElementBuildProps(elements, [uuid("second"), uuid("first")])

        expect(props.get(1)?.build).toBe(1)
        expect(props.get(0)?.build).toBe(2)
    })

    it("accepts enum names for the build start mode", () => {
        const elements = [
            { ...element("a"), buildIn: { start: "START_WITH_SLIDE" } },
            { ...element("b"), buildIn: { start: "START_ON_CLICK" } },
            { ...element("c"), buildIn: { start: "START_WITH_PREVIOUS" } }
        ]
        const props = getElementBuildProps(elements, ["a", "b", "c"].map(uuid))

        expect(props.has(0)).toBe(false)
        expect(props.get(1)?.build).toBe(1)
        expect(props.get(2)?.build).toBe(1)
    })
})

describe("mapProTransition", () => {
    it("maps the effect name and converts seconds to milliseconds", () => {
        expect(mapProTransition({ duration: 0.75, effect: { name: "Dissolve" } })).toEqual({ type: "fade", duration: 750, easing: "sine" })
        expect(mapProTransition({ duration: 1, effect: { name: "Blur" } })?.type).toBe("blur")
        expect(mapProTransition({ duration: 0.5, effect: { name: "Push" } })?.type).toBe("slide")
        expect(mapProTransition({ duration: 0.5, effect: { name: "Zoom" } })?.type).toBe("scale")
        expect(mapProTransition({ duration: 0.5, effect: { name: "Crossfade" } })?.type).toBe("crossfade")
    })

    it("uses the fallback duration when the proto omits it and skips empty transitions", () => {
        expect(mapProTransition({ effect: { renderId: "com.rv.fly" } }, 800)).toEqual({ type: "fly", duration: 800, easing: "sine" })
        expect(mapProTransition({ duration: 0, effect: { name: "None" } })).toEqual({ type: "none", duration: 0, easing: "sine" })
        expect(mapProTransition({})).toBeUndefined()
        expect(mapProTransition(undefined)).toBeUndefined()
    })
})

describe("mapProHotKey", () => {
    it("maps HotKey.KeyCode numbers and enum names to fork hot key text", () => {
        expect(mapProHotKey({ code: 65, controlIdentifier: "ignored" })).toBe("F1")
        expect(mapProHotKey({ code: 28 })).toBe("1")
        expect(mapProHotKey({ code: 27 })).toBe("0")
        expect(mapProHotKey({ code: 1 })).toBe("A")
        expect(mapProHotKey({ code: "KEY_CODE_F5" })).toBe("F5")
        expect(mapProHotKey({ code: 90 })).toBe("")
        expect(mapProHotKey(undefined)).toBe("")
    })
})

describe("getProSlideFields", () => {
    it("reads disabled, hot key, slide transition and media transition from a cue", () => {
        const slide = {
            uuid: uuid("cue-1"),
            isEnabled: false,
            hotKey: { code: 69 },
            actions: [
                { slide: { presentation: { baseSlide: { backgroundColor: { alpha: 1 } }, transition: { duration: 0.5, effect: { name: "Blur" } } } } },
                { media: { element: { url: { absoluteString: "C:/media/bg.mp4" } }, transition: { duration: 0.8, effect: { name: "Fade" } } } }
            ]
        }
        const fields = getProSlideFields(slide)

        expect(fields.disabled).toBe(true)
        expect(fields.hotKey).toBe("F5")
        expect(fields.transition).toEqual({ type: "blur", duration: 500, easing: "sine" })
        expect(fields.mediaTransition).toEqual({ type: "fade", duration: 800, easing: "sine" })
        expect(fields.baseSlide.backgroundColor).toEqual({ alpha: 1 })
    })
})
