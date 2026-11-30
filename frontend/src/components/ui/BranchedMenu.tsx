import React, { useState } from 'react';
import { ChevronDown, ChevronRight } from 'lucide-react';

export interface BranchedMenuItem {
  value?: string;
  label: string;
  icon?: React.ComponentType<{ className?: string }>;
  badge?: string;
  badgeColor?: 'green' | 'emerald' | 'white';
  children?: BranchedMenuItem[];
}

interface BranchedMenuProps {
  items: BranchedMenuItem[];
  defaultOpen?: number[];
  defaultActive?: string;
  onSelect?: (value: string, item: BranchedMenuItem) => void;
  width?: number;
  rowHeight?: number;
  indent?: number;
  trunk?: number;
  radius?: number;
  lineWidth?: number;
  fontSize?: number;
}

export const BranchedMenu: React.FC<BranchedMenuProps> = ({
  items,
  defaultOpen = [0, 1, 2],
  defaultActive = 'overview',
  onSelect,
  width = 220,
  rowHeight = 32,
  indent = 28,
  trunk = 12,
  radius = 6,
  lineWidth = 1.2,
  fontSize = 12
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
            {/* Minimal Group Header */}
            <div
              onClick={() => hasChildren && toggleGroup(groupIdx)}
              className="flex items-center justify-between px-2 py-1 rounded cursor-pointer hover:bg-neutral-900/60 transition-colors"
            >
              <span className="text-[10px] font-bold tracking-wider uppercase text-neutral-500">
                {group.label}
              </span>
              {hasChildren && (
                <span className="text-neutral-600">
                  {isOpen ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
                </span>
              )}
            </div>

            {/* Tree Branch Container */}
            {hasChildren && isOpen && (
              <div className="relative pl-2 mt-0.5">
                {/* SVG Branch Trunk & Curves */}
                <svg
                  className="absolute left-2 top-0 pointer-events-none"
                  width={indent}
                  height={group.children!.length * rowHeight}
                  style={{ overflow: 'visible' }}
                >
                  {/* Vertical Trunk Line */}
                  <line
                    x1={trunk}
                    y1={0}
                    x2={trunk}
                    y2={(group.children!.length - 1) * rowHeight + rowHeight / 2}
                    stroke="#222222"
                    strokeWidth={lineWidth}
                    strokeLinecap="round"
                  />
                  {/* Lateral Branch Curves to Each Item */}
                  {group.children!.map((child, childIdx) => {
                    const y = childIdx * rowHeight + rowHeight / 2;
                    const isActive = child.value === activeValue;
                    return (
                      <path
                        key={childIdx}
                        d={`M ${trunk} ${y} Q ${trunk + radius} ${y} ${indent - 2} ${y}`}
                        fill="none"
                        stroke={isActive ? '#00ff66' : '#222222'}
                        strokeWidth={isActive ? lineWidth * 1.4 : lineWidth}
                        className="transition-colors duration-150"
                      />
                    );
                  })}
                </svg>

                {/* Branch Item Rows */}
                <div className="flex flex-col" style={{ paddingLeft: `${indent}px` }}>
                  {group.children!.map((child, childIdx) => {
                    const isActive = child.value === activeValue;
                    const Icon = child.icon;

                    return (
                      <button
                        key={childIdx}
                        onClick={() => handleItemClick(child)}
                        style={{ height: `${rowHeight}px`, fontSize: `${fontSize}px` }}
                        className={`w-full flex items-center justify-between pr-2 rounded text-left transition-all duration-100 cursor-pointer ${
                          isActive
                            ? 'text-white font-medium bg-neutral-900 border-l-2 border-[#00ff66]'
                            : 'text-neutral-400 hover:text-white hover:bg-neutral-950'
                        }`}
                      >
                        <div className="flex items-center gap-2 truncate">
                          {Icon && <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-[#00ff66]' : 'text-neutral-500'}`} />}
                          <span className="truncate">{child.label}</span>
                        </div>
                        {child.badge && (
                          <span
                            className={`text-[9px] px-1.5 py-0.5 rounded-full font-mono ${
                              child.badgeColor === 'emerald'
                                ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                                : child.badgeColor === 'green'
                                ? 'bg-[#00ff66]/10 text-[#00ff66] border border-[#00ff66]/30'
                                : 'liquid-glass-subtle text-emerald-100/70'
                            }`}
                          >
                            {child.badge}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

export default BranchedMenu;
