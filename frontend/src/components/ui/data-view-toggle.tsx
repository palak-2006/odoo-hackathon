import { LayoutGrid, List } from "lucide-react"
import { Button } from "./button"

export type DataView = "table" | "cards"

export function DataViewToggle({ value, onChange }: { value: DataView; onChange: (value: DataView) => void }) {
  return (
    <div className="inline-flex rounded-md border bg-muted/40 p-0.5" aria-label="Choose data layout">
      <Button type="button" size="icon" variant={value === "table" ? "secondary" : "ghost"} className="h-7 w-7" onClick={() => onChange("table")} aria-label="Table view">
        <List className="h-4 w-4" />
      </Button>
      <Button type="button" size="icon" variant={value === "cards" ? "secondary" : "ghost"} className="h-7 w-7" onClick={() => onChange("cards")} aria-label="Card view">
        <LayoutGrid className="h-4 w-4" />
      </Button>
    </div>
  )
}
