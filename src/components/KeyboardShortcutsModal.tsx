import React, { useEffect } from 'react';
import {
  Command,
  CornerDownLeft,
  FileDown,
  Keyboard,
  Play,
  Sliders,
  Sparkles,
  X,
} from 'lucide-react';

interface KeyboardShortcutsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface ShortcutItem {
  keys: string[];
  description: string;
  context: string;
}

const SHORTCUT_GROUPS: { title: string; shortcuts: ShortcutItem[] }[] = [
  {
    title: 'Global & Modal Controls',
    shortcuts: [
      {
        keys: ['?'],
        description: 'Open this Keyboard Shortcuts help dialog',
        context: 'Global (outside text inputs)',
      },
      {
        keys: ['Esc'],
        description: 'Close active modal, drawer, or live transformation dialog',
        context: 'Global',
      },
    ],
  },
  {
    title: 'Transformation Dashboard',
    shortcuts: [
      {
        keys: ['Ctrl', 'Enter'],
        description: 'Start multi-agent transformation pipeline (auto-intakes draft text)',
        context: 'Dashboard',
      },
      {
        keys: ['⌘', 'Enter'],
        description: 'Start multi-agent transformation pipeline on macOS',
        context: 'Dashboard (macOS)',
      },
    ],
  },
  {
    title: 'Live Transformation Pipeline',
    shortcuts: [
      {
        keys: ['Enter'],
        description: 'Open and inspect generated results when pipeline completes',
        context: 'Live Run Modal',
      },
      {
        keys: ['Esc'],
        description: 'Cancel in-progress transformation pipeline and close modal',
        context: 'Live Run Modal',
      },
    ],
  },
  {
    title: 'Results, Tuning & Verification',
    shortcuts: [
      {
        keys: ['Enter'],
        description: 'Apply custom micro-tuning instruction and re-audit factual claims',
        context: 'Tuning Input',
      },
      {
        keys: ['Esc'],
        description: 'Close Factual Claims drawer or FactBase reference drawer',
        context: 'Results View',
      },
    ],
  },
];

export const KeyboardShortcutsModal: React.FC<KeyboardShortcutsModalProps> = ({
  isOpen,
  onClose,
}) => {
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#1C192E]/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="shortcuts-dialog-title"
    >
      <div className="bg-white border border-[#E8E2F7] rounded-xl max-w-2xl w-full p-6 shadow-2xl space-y-6 animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[#E8E2F7] pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#F8F6FF] border border-[#B794F4] flex items-center justify-center text-[#5E60CE]">
              <Keyboard className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#5E60CE]">
                Operator Accessibility
              </span>
              <h2 id="shortcuts-dialog-title" className="text-xl font-extrabold text-[#1C192E]">
                Keyboard Shortcuts
              </h2>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <kbd className="hidden sm:inline-block px-1.5 py-0.5 text-[10px] font-mono text-[#534D72] bg-[#F8F6FF] border border-[#E8E2F7] rounded">
              Esc
            </kbd>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 text-[#534D72] hover:text-[#1C192E] hover:bg-[#F8F6FF] rounded-md transition-colors"
              aria-label="Close keyboard shortcuts dialog"
              title="Close (Esc)"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content list */}
        <div className="space-y-5 max-h-[60vh] overflow-y-auto pr-1">
          {SHORTCUT_GROUPS.map((group) => (
            <div key={group.title} className="space-y-2.5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#534D72]">
                {group.title}
              </h3>
              <div className="bg-[#F8F6FF] border border-[#E8E2F7] rounded-lg divide-y divide-[#E8E2F7] overflow-hidden">
                {group.shortcuts.map((item, idx) => (
                  <div
                    key={idx}
                    className="p-3 flex items-center justify-between gap-4 hover:bg-white/80 transition-colors"
                  >
                    <div className="space-y-0.5">
                      <p className="text-xs font-semibold text-[#1C192E]">
                        {item.description}
                      </p>
                      <span className="text-[10px] text-[#534D72]">
                        Scope: {item.context}
                      </span>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      {item.keys.map((k, kIdx) => (
                        <React.Fragment key={kIdx}>
                          {kIdx > 0 && (
                            <span className="text-xs text-[#534D72] font-mono">+</span>
                          )}
                          <kbd className="px-2 py-1 text-xs font-mono font-semibold text-[#1C192E] bg-white border border-[#B794F4] rounded shadow-xs min-w-[24px] text-center">
                            {k}
                          </kbd>
                        </React.Fragment>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Footer tip */}
        <div className="border-t border-[#E8E2F7] pt-4 flex items-center justify-between text-xs text-[#534D72]">
          <span className="flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-[#5E60CE]" />
            Tip: Press <kbd className="font-mono font-bold bg-[#F8F6FF] px-1 py-0.5 rounded border border-[#E8E2F7] text-[#1C192E]">?</kbd> anywhere to toggle this cheat sheet.
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 text-xs font-semibold text-white bg-[#5E60CE] rounded-md hover:bg-[#7B6DFF] transition-colors"
          >
            Got it
          </button>
        </div>
      </div>
    </div>
  );
};
