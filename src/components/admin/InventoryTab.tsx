import { useState } from "react";
import CategoryTree from "./CategoryTree";
import BulkInventoryEditor from "./BulkInventoryEditor";
import { ScrollArea } from "@/components/ui/scroll-area";

interface InventoryTabProps {
  selectedLocation?: string;
}

const InventoryTab = ({ selectedLocation }: InventoryTabProps = {}) => {
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);
  const [selectedCategoryName, setSelectedCategoryName] = useState<string | null>(null);

  return (
    <div className="flex gap-4 h-[calc(100vh-180px)]">
      {/* Left panel: Category tree */}
      <div className="w-64 shrink-0 border rounded-md p-3">
        <ScrollArea className="h-full">
          <CategoryTree
            selectedCategoryId={selectedCategoryId}
            onSelectCategory={(id, name) => {
              setSelectedCategoryId(id);
              setSelectedCategoryName(name);
            }}
          />
        </ScrollArea>
      </div>

      {/* Right panel: Bulk editor */}
      <div className="flex-1 min-w-0 overflow-auto">
        <BulkInventoryEditor
          categoryId={selectedCategoryId}
          categoryName={selectedCategoryName}
          selectedLocation={selectedLocation}
        />
      </div>
    </div>
  );
};

export default InventoryTab;
