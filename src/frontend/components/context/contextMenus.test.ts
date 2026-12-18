import { readFileSync } from "fs"
import { fileURLToPath } from "url"
import { describe, expect, it } from "vitest"
import { contextMenuItems, contextMenuLayouts } from "./contextMenus"

const en = JSON.parse(readFileSync(fileURLToPath(new URL("../../../../public/lang/en.json", import.meta.url)), "utf-8"))

describe("ProPresenter cue list context menu", () => {
    it("matches the ProPresenter order for the supported commands", () => {
        expect(contextMenuLayouts.project_show).toEqual([
            "pp_hide_item",
            "pp_unhide_item",
            "pp_show_hidden",
            "pp_add_to",
            "pp_arrangement",
            "pp_destination",
            "pp_edit_cue",
            "SEPARATOR",
            "copy",
            "paste",
            "remove",
            "duplicate",
            "SEPARATOR",
            "pp_show_in_library",
            "pp_export_bundle",
            "pp_export_images",
            "SEPARATOR",
            "GROUP_rename_only",
            "mark_played",
            "private"
        ])
    })

    it("defines the cue hide and destination entries", () => {
        expect(contextMenuItems.pp_hide_item.label).toBe("pp.hide_item")
        expect(contextMenuItems.pp_unhide_item.label).toBe("pp.unhide_item")
        expect(contextMenuItems.pp_show_hidden.label).toBe("pp.show_hidden")
        expect(contextMenuItems.pp_destination.label).toBe("pp.destination")
        expect(contextMenuItems.pp_destination.items).toEqual(["LOAD_pp_destination"])
    })

    it("defines the dynamic submenus", () => {
        expect(contextMenuItems.pp_add_to.items).toEqual(["LOAD_pp_add_to"])
        expect(contextMenuItems.pp_arrangement.items).toEqual(["LOAD_pp_arrangement"])
    })

    it("has ProPresenter labels in the pp namespace", () => {
        expect(en.pp.add_to).toBe("Add to")
        expect(en.pp.arrangement).toBe("Arrangement")
        expect(en.pp.edit).toBe("Edit")
        expect(en.pp.show_in_library).toBe("Show in Library")
        expect(en.pp.export_bundle).toBe("Export as Bundle...")
        expect(en.pp.export_images).toBe("Export as Images...")
        expect(en.pp.hide_item).toBe("Hide Item")
        expect(en.pp.unhide_item).toBe("Unhide Item")
        expect(en.pp.show_hidden).toBe("Show Hidden Items")
        expect(en.pp.destination).toBe("Destination")
    })

    it("resolves every project_show item to a definition", () => {
        contextMenuLayouts.project_show.forEach((id) => {
            if (id === "SEPARATOR" || id.startsWith("GROUP_")) return
            expect(contextMenuItems[id], id).toBeDefined()
        })
    })
})
