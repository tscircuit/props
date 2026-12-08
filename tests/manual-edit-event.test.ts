import { expect, test } from "bun:test"
import { manual_edit_event } from "lib/manual-edits"

test("manual_edit_event parses pcb and schematic group location edit events", () => {
  const pcbGroupEvent = {
    edit_event_id: "evt_1",
    edit_event_type: "edit_pcb_group_location" as const,
    created_at: 1700000000000,
    pcb_group_id: "pcb_group_1",
    original_center: { x: 0, y: 0 },
    new_center: { x: 10, y: 5 },
  }
  const schematicGroupEvent = {
    edit_event_id: "evt_2",
    edit_event_type: "edit_schematic_group_location" as const,
    created_at: 1700000000001,
    schematic_group_id: "schematic_group_1",
    original_center: { x: 1, y: 2 },
    new_center: { x: 4, y: 6 },
  }

  expect(manual_edit_event.parse(pcbGroupEvent)).toEqual(pcbGroupEvent)
  expect(manual_edit_event.parse(schematicGroupEvent)).toEqual(
    schematicGroupEvent,
  )
})
