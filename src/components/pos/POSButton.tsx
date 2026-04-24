import { Pencil, GripVertical, Trash2, Copy, Package, ChevronLeft, ChevronRight } from "lucide-react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import type { PosButton as PosButtonType } from "@/hooks/use-pos-layout";

interface Props {
  button: PosButtonType;
  editMode: boolean;
  bulkMode?: boolean;
  selected?: boolean;
  stock?: number;
  onClick: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onDuplicate?: () => void;
  onToggleSelect?: () => void;
  onMoveHorizontal?: (direction: -1 | 1) => void;
  canMoveLeft?: boolean;
  canMoveRight?: boolean;
}

const sizeClasses: Record<string, string> = {
  small: "py-1.5 text-[11px]",
  medium: "py-2.5 text-xs",
  large: "py-3.5 text-sm",
};

const POSButton = ({
  button, editMode, bulkMode, selected, stock,
  onClick, onEdit, onDelete, onDuplicate, onToggleSelect,
  onMoveHorizontal, canMoveLeft, canMoveRight,
}: Props) => {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: button.id,
    disabled: !editMode || bulkMode,
    data: {
      type: "button",
      sectionId: button.section_id,
      tabId: button.tab_id,
    },
  });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
    ...(button.color ? { borderLeftWidth: 3, borderLeftColor: button.color } : {}),
  };

  const handlePrimaryClick = () => {
    if (bulkMode && onToggleSelect) { onToggleSelect(); return; }
    if (editMode) { onEdit(); return; }
    onClick();
  };

  const showStock = editMode && button.inventory_id && typeof stock === "number";
  const lowStock = showStock && (stock as number) <= 0;

  return (
    <div ref={setNodeRef} style={style} className={`relative group ${editMode && !bulkMode ? "pt-2" : ""}`}>
      <button
        onClick={handlePrimaryClick}
        className={`relative w-full overflow-hidden flex items-center px-2 rounded-md border bg-background hover:bg-accent transition-colors font-medium ${sizeClasses[button.size] || sizeClasses.medium} ${selected ? "ring-2 ring-primary" : ""} ${editMode && !bulkMode ? "border-dashed border-primary/40" : ""}`}
      >
        {button.color && (
          <span
            className="absolute top-0 right-0 w-3.5 h-3.5"
            style={{ background: button.color, clipPath: "polygon(100% 0, 0 0, 100% 100%)" }}
          />
        )}
        {bulkMode && (
          <span className={`mr-1.5 h-4 w-4 shrink-0 rounded border-2 flex items-center justify-center ${selected ? "bg-primary border-primary text-primary-foreground" : "border-muted-foreground/60 bg-background"}`}>
            {selected && <span className="text-[10px] leading-none font-bold">✓</span>}
          </span>
        )}
        <span className="flex-1 text-center truncate">{button.label}</span>
        {showStock && (
          <span
            className={`text-[9px] font-bold shrink-0 ml-1 px-1 rounded ${lowStock ? "bg-destructive/20 text-destructive" : "bg-muted text-muted-foreground"}`}
            title="Lagerbeholdning"
          >
            <Package className="h-2.5 w-2.5 inline mr-0.5" />{stock}
          </span>
        )}
        {button.price > 0 && (
          <span className="text-[10px] font-bold text-primary shrink-0 ml-1">{button.price},-</span>
        )}
      </button>
      {editMode && !bulkMode && (
        <div className="absolute -top-1 right-0 flex gap-0.5 opacity-90 group-hover:opacity-100 transition-opacity z-10">
          <button
            {...attributes}
            {...listeners}
            className="bg-muted hover:bg-muted-foreground/30 rounded shadow-sm border border-border p-1 cursor-grab active:cursor-grabbing"
            onClick={e => e.stopPropagation()}
            title="Dra knapp"
          >
            <GripVertical className="h-3.5 w-3.5" />
          </button>
          {onMoveHorizontal && (
            <>
              <button
                onClick={e => { e.stopPropagation(); onMoveHorizontal(-1); }}
                disabled={!canMoveLeft}
                className="bg-muted hover:bg-muted-foreground/30 rounded shadow-sm border border-border p-1 disabled:opacity-30"
                title="Flytt venstre"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
              </button>
              <button
                onClick={e => { e.stopPropagation(); onMoveHorizontal(1); }}
                disabled={!canMoveRight}
                className="bg-muted hover:bg-muted-foreground/30 rounded shadow-sm border border-border p-1 disabled:opacity-30"
                title="Flytt høyre"
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </>
          )}
          {onDuplicate && (
            <button
              onClick={e => { e.stopPropagation(); onDuplicate(); }}
              className="bg-secondary text-secondary-foreground hover:bg-secondary/80 rounded shadow-sm border border-border p-1"
              title="Dupliser"
            >
              <Copy className="h-3.5 w-3.5" />
            </button>
          )}
          <button
            onClick={e => { e.stopPropagation(); onEdit(); }}
            className="bg-primary text-primary-foreground hover:bg-primary/90 rounded shadow-sm border border-primary p-1"
            title="Rediger knapp"
          >
            <Pencil className="h-3.5 w-3.5" />
          </button>
          <button
            onClick={e => { e.stopPropagation(); onDelete(); }}
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90 rounded shadow-sm border border-destructive p-1"
            title="Slett knapp"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  );
};

export default POSButton;
