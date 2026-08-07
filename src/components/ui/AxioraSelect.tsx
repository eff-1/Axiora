"use client";

import { useState, useRef, useEffect } from "react";
import { ChevronRightIcon, CheckCircleIcon, SearchIcon } from "@/components/ui/icons";

export interface OptionItem {
  value: string;
  label: string;
  sublabel?: string;
}

interface AxioraSelectProps {
  options: OptionItem[];
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
  className?: string;
  width?: string;
  searchable?: boolean;
}

export function AxioraSelect({
  options,
  value,
  onChange,
  placeholder = "Select an option...",
  className = "",
  width = "100%",
  searchable = true,
}: AxioraSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const selectedOption = options.find((opt) => opt.value === value);

  const filteredOptions = options.filter((opt) =>
    opt.label.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (opt.sublabel && opt.sublabel.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (isOpen && searchable && options.length > 5) {
      setTimeout(() => searchInputRef.current?.focus(), 50);
    }
  }, [isOpen, searchable, options.length]);

  return (
    <div
      className={`axiora-custom-select-wrapper ${className}`}
      ref={containerRef}
      style={{ width, maxWidth: "100%" }}
    >
      <button
        type="button"
        className={`axiora-select-trigger ${isOpen ? "open" : ""}`}
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", overflow: "hidden", flex: 1 }}>
          <span className="axiora-select-accent-bar" />
          <span className="axiora-select-value">
            {selectedOption ? selectedOption.label : placeholder}
          </span>
        </div>

        <span
          style={{
            transform: isOpen ? "rotate(90deg)" : "rotate(0deg)",
            transition: "transform 0.2s cubic-bezier(0.16, 1, 0.3, 1)",
            display: "inline-flex",
            alignItems: "center",
            color: isOpen ? "var(--color-brand-primary)" : "var(--color-text-tertiary)",
            flexShrink: 0,
          }}
        >
          <ChevronRightIcon size={14} />
        </span>
      </button>

      {isOpen && (
        <div className="axiora-select-popover">
          {searchable && options.length > 5 && (
            <div className="axiora-select-search-box">
              <SearchIcon size={13} color="var(--color-text-tertiary)" />
              <input
                ref={searchInputRef}
                type="text"
                placeholder="Search options..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="axiora-select-search-input"
              />
            </div>
          )}

          <div className="axiora-select-options-list">
            {filteredOptions.length === 0 ? (
              <div style={{ padding: "0.6rem 0.75rem", fontSize: "var(--text-xs)", color: "var(--color-text-tertiary)", textAlign: "center" }}>
                No matching options
              </div>
            ) : (
              filteredOptions.map((opt) => {
                const isSelected = opt.value === value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    className={`axiora-select-option ${isSelected ? "selected" : ""}`}
                    onClick={() => {
                      onChange(opt.value);
                      setIsOpen(false);
                      setSearchTerm("");
                    }}
                  >
                    <div style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", flex: 1 }}>
                      <div className="axiora-select-option-label">
                        {opt.label}
                      </div>
                      {opt.sublabel && (
                        <div className="axiora-select-option-sublabel">
                          {opt.sublabel}
                        </div>
                      )}
                    </div>
                    {isSelected && (
                      <span className="axiora-select-check-icon">
                        <CheckCircleIcon size={14} />
                      </span>
                    )}
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
export default AxioraSelect;
