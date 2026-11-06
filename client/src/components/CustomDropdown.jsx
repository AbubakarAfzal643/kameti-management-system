import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, Check, Search } from "lucide-react";

export default function CustomDropdown({
  value,
  onChange,
  options = [],
  placeholder = "Select an option...",
  label,
  required = false,
  icon: LeftIcon,
  className = "",
  disabled = false,
  searchable = true,
  excludeSelected = false,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const dropdownRef = useRef(null);
  const triggerRef = useRef(null);

  // Close on outside click
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  // Normalize options to { value, label, subtitle, icon }
  const normalizedOptions = options.map((opt) => {
    if (typeof opt === "string" || typeof opt === "number") {
      return { value: String(opt), label: String(opt) };
    }
    return {
      value: String(opt.value),
      label: String(opt.label ?? opt.value),
      subtitle: opt.subtitle,
      icon: opt.icon,
    };
  });

  const selectedOption = normalizedOptions.find(
    (opt) => String(opt.value) === String(value)
  );

  const filteredOptions = normalizedOptions.filter((opt) => {
    if (excludeSelected && String(opt.value) === String(value)) return false;
    if (!searchTerm.trim()) return true;
    const term = searchTerm.toLowerCase();
    return (
      opt.label.toLowerCase().includes(term) ||
      (opt.subtitle && opt.subtitle.toLowerCase().includes(term))
    );
  });

  function handleSelect(val) {
    onChange(val);
    setIsOpen(false);
    setSearchTerm("");
  }

  function handleOptionKeyDown(event, index) {
    const optionElements = dropdownRef.current?.querySelectorAll('[role="option"]');
    if (!optionElements?.length) return;

    if (event.key === "Escape") {
      event.preventDefault();
      setIsOpen(false);
      triggerRef.current?.focus();
    } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const direction = event.key === "ArrowDown" ? 1 : -1;
      const nextIndex = (index + direction + optionElements.length) % optionElements.length;
      optionElements[nextIndex].focus();
    } else if (event.key === "Home" || event.key === "End") {
      event.preventDefault();
      optionElements[event.key === "Home" ? 0 : optionElements.length - 1].focus();
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      handleSelect(filteredOptions[index].value);
      triggerRef.current?.focus();
    }
  }

  return (
    <div className={`relative w-full ${className}`} ref={dropdownRef}>
      {label && (
        <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-2">
          {label} {required && <span className="text-rose-400">*</span>}
        </label>
      )}

      {/* Dropdown Trigger Button */}
      <button
        ref={triggerRef}
        type="button"
        disabled={disabled}
        onClick={() => setIsOpen((prev) => !prev)}
        onKeyDown={(event) => {
          if (isOpen && event.key === "Escape") {
            event.preventDefault();
            setIsOpen(false);
          } else if (isOpen && event.key === "ArrowDown") {
            event.preventDefault();
            dropdownRef.current?.querySelector('[role="option"]')?.focus();
          }
        }}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-label={label || placeholder}
        className={`group relative flex w-full items-center justify-between rounded-2xl border bg-black/45 py-3.5 px-4 text-sm font-medium text-white shadow-inner transition-all duration-200 select-none backdrop-blur-xl ${
          isOpen
            ? "border-cyan-400 ring-2 ring-cyan-500/25 bg-black/70 shadow-[0_0_20px_rgba(6,182,212,0.2)]"
            : "border-white/15 hover:border-white/30 hover:bg-black/60"
        } ${disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}`}
      >
        <div className="flex items-center gap-3 min-w-0">
          {LeftIcon && (
            <div className="text-white shrink-0">
              <LeftIcon size={18} className="text-white stroke-white" />
            </div>
          )}
          <span
            className={`truncate text-sm font-semibold ${
              selectedOption ? "text-white" : "text-slate-400"
            }`}
          >
            {selectedOption ? selectedOption.label : placeholder}
          </span>
          {selectedOption?.subtitle && (
            <span className="hidden sm:inline-block text-[11px] font-normal text-slate-400 bg-white/10 px-2 py-0.5 rounded-full border border-white/10">
              {selectedOption.subtitle}
            </span>
          )}
        </div>

        <motion.div
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={{ duration: 0.2 }}
          className="text-white shrink-0 ml-2"
        >
          <ChevronDown size={18} className="text-white stroke-white" />
        </motion.div>
      </button>

      {/* Dropdown Menu Overlay */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 4, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            className="absolute left-0 right-0 top-full z-[120] mt-1.5 overflow-hidden rounded-2xl border border-white/15 bg-[#0D121D]/95 p-2 shadow-[0_20px_50px_rgba(0,0,0,0.9),0_0_25px_rgba(6,182,212,0.15)] backdrop-blur-2xl"
          >
            {/* Search filter if there are more than 4 options */}
            {searchable && normalizedOptions.length > 4 && (
              <div className="relative mb-2 px-1 pt-1">
                <Search
                  size={15}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white stroke-white pointer-events-none"
                />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Type to filter..."
                  autoFocus
                  className="w-full rounded-xl border border-white/10 bg-white/[0.04] py-2 pl-9 pr-3 text-xs text-white placeholder-slate-400 focus:border-cyan-400 focus:outline-none"
                />
              </div>
            )}

            {/* Scrollable list of options */}
            <div className="hide-scrollbar max-h-60 overflow-y-auto space-y-1 pr-1" role="listbox" aria-label={label || placeholder}>
              {filteredOptions.length === 0 ? (
                <div className="p-4 text-center text-xs text-slate-400">
                  No matching options found
                </div>
              ) : (
                filteredOptions.map((opt) => {
                  const isSelected = String(opt.value) === String(value);
                  const ItemIcon = opt.icon;
                  return (
                    <motion.div
                      key={opt.value}
                      whileHover={{ x: 2 }}
                      onClick={() => handleSelect(opt.value)}
                      onKeyDown={(event) => handleOptionKeyDown(event, filteredOptions.indexOf(opt))}
                      role="option"
                      aria-selected={isSelected}
                      tabIndex={0}
                      className={`flex items-center justify-between rounded-xl px-3 py-2.5 text-xs sm:text-sm cursor-pointer transition-all duration-150 ${
                        isSelected
                          ? "bg-gradient-to-r from-cyan-500/25 via-teal-500/15 to-transparent text-white font-bold border border-cyan-400/40 shadow-[0_0_12px_rgba(6,182,212,0.2)]"
                          : "text-slate-300 hover:bg-white/[0.08] hover:text-white"
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        {ItemIcon && (
                          <ItemIcon size={16} className="text-white stroke-white shrink-0" />
                        )}
                        <span className="truncate">{opt.label}</span>
                        {opt.subtitle && (
                          <span className="text-[10px] text-slate-400 font-normal">
                            · {opt.subtitle}
                          </span>
                        )}
                      </div>

                      {isSelected && (
                        <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-cyan-500 text-white shadow-[0_0_8px_#06b6d4]">
                          <Check size={12} strokeWidth={3} className="text-white stroke-white" />
                        </div>
                      )}
                    </motion.div>
                  );
                })
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
