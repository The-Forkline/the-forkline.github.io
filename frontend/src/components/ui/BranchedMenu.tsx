import React, { useState } from 'react';
import { ChevronDown, ChevronRight } from 'lucide-react';

export interface BranchedMenuItem {
  value?: string;
  label: string;
  icon?: React.ComponentType<{ className?: string }>;
  badge?: string;
  children?: BranchedMenuItem[];
}

interface BranchedMenuProps {
  items: BranchedMenuItem[];
  defaultOpen?: number[];
  defaultActive?: string;
  onSelect?: (value: string, item: BranchedMenuItem) => void;
  width?: number;
}

export const BranchedMenu: React.FC<BranchedMenuProps> = ({
  items,
  defaultOpen = [0, 1, 2],
  defaultActive = 'overview',
  onSelect,
  width = 220
}) => {
  const [openGroups, setOpenGroups] = useState<Record<number, boolean>>(() => {
    const map: Record<number, boolean> = {};
    defaultOpen.forEach((idx) => {
      map[idx] = true;
    });
    return map;
  });
  const [activeValue, setActiveValue] = useState(defaultActive);

  const toggleGroup = (index: number) => {
    setOpenGroups((prev) => ({ ...prev, [index]: !prev[index] }));
  };

  const handleItemClick = (item: BranchedMenuItem) => {
    if (item.value) {
      setActiveValue(item.value);
      if (onSelect) onSelect(item.value, item);
    }
  };

  return (
    <div style={{ width: `${width}px` }} className="select-none flex flex-col gap-2 font-mono">
      {items.map((group, groupIdx) => {
        const isOpen = !!openGroups[groupIdx];
        const hasChildren = group.children && group.children.length > 0;

        return (
          <div key={groupIdx} className="flex flex-col">
            <div
              onClick={() => hasChildren && toggleGroup(groupIdx)}
              className="flex items-center justify-between px-2 py-1 rounded cursor-pointer bw-row"
            >
              <span className="text-[10px] font-bold tracking-wider uppercase bw-text-muted">
                {group.label}
              </span>
              {hasChildren && (
                <span className="bw-text-muted">
                  {isOpen ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
                </span>
              )}
            </div>

            {hasChildren && isOpen && (
              <div className="pl-3 mt-1 space-y-0.5">
                {group.children!.map((child, childIdx) => {
                  const isActive = child.value === activeValue;
                  const Icon = child.icon;
                  return (
                    <button
                      key={childIdx}
                      onClick={() => handleItemClick(child)}
                      className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded text-xs text-left cursor-pointer ${
                        isActive ? 'bw-btn-primary font-semibold' : 'bw-text-secondary bw-row'
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        {Icon && <Icon className="w-3.5 h-3.5" />}
                        <span className="truncate">{child.label}</span>
                      </div>
                      {child.badge && (
                        <span className="text-[9px] px-1.5 py-0.5 rounded bw-badge font-mono">
                          {child.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

export default BranchedMenu;
