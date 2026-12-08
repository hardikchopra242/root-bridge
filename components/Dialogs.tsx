import React from 'react';
import { X, Plus } from 'lucide-react';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}

export function Modal({ isOpen, onClose, title, children }: ModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-white dark:bg-[#111] border border-gray-200 dark:border-white/10 rounded-2xl w-full max-w-md shadow-xl dark:shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-white/10">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">{title}</h2>
          <button onClick={onClose} className="p-1 text-gray-500 hover:text-gray-900 dark:text-white/50 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-white/10 rounded-lg transition-colors cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-6">
          {children}
        </div>
      </div>
    </div>
  );
}

export function FeedbackModal({
  isOpen,
  onClose,
  onSubmit,
}: {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (feedback: string) => Promise<void>;
}) {
  const [feedback, setFeedback] = React.useState('');
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  React.useEffect(() => {
    if (isOpen) {
      setFeedback('');
      setIsSubmitting(false);
    }
  }, [isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!feedback.trim() || isSubmitting) return;
    setIsSubmitting(true);
    await onSubmit(feedback);
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Submit Feedback">
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-gray-500 dark:text-white/50 mb-1 uppercase tracking-wider">Your Feedback or Bug Report</label>
            <textarea
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
              placeholder="Tell us what you think or report an issue..."
              rows={5}
              className="w-full bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-xl px-4 py-3 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-white/20 resize-none"
              autoFocus
              disabled={isSubmitting}
            />
          </div>
        </div>
        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 text-sm font-medium text-gray-600 dark:text-white/70 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-white/10 rounded-xl transition-colors cursor-pointer"
            disabled={isSubmitting}
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={!feedback.trim() || isSubmitting}
            className="px-5 py-2.5 text-sm font-medium bg-blue-600 hover:bg-blue-700 text-white rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-sm cursor-pointer"
          >
            {isSubmitting ? 'Submitting...' : 'Submit'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
export function PromptModal({
  isOpen,
  onClose,
  onSubmit,
  title,
  placeholder,
  initialValue = '',
  initialDescription = '',
  showDescription = false
}: {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (value: string, description?: string) => void;
  title: string;
  placeholder: string;
  initialValue?: string;
  initialDescription?: string;
  showDescription?: boolean;
}) {
  const [value, setValue] = React.useState(initialValue);
  const [description, setDescription] = React.useState(initialDescription);
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  React.useEffect(() => {
    if (isOpen) {
      setValue(initialValue);
      setDescription(initialDescription);
      setIsSubmitting(false);
    }
  }, [isOpen, initialValue, initialDescription]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!value.trim() || isSubmitting) return;
    setIsSubmitting(true);
    await onSubmit(value, description);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title}>
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-gray-500 dark:text-white/50 mb-1 uppercase tracking-wider">Name</label>
            <input
              type="text"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder={placeholder}
              className="w-full bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-xl px-4 py-3 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-white/20"
              autoFocus
              disabled={isSubmitting}
            />
          </div>
          {showDescription && (
            <div>
              <label className="block text-xs font-medium text-gray-500 dark:text-white/50 mb-1 uppercase tracking-wider">Description (Optional)</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Add a short description for this family tree..."
                rows={3}
                className="w-full bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-xl px-4 py-3 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-white/20 resize-none"
                disabled={isSubmitting}
              />
            </div>
          )}
        </div>
        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-gray-600 dark:text-white/70 hover:text-gray-900 dark:hover:text-white transition-colors cursor-pointer"
            disabled={isSubmitting}
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={!value.trim() || isSubmitting}
            className="px-4 py-2 text-sm font-medium bg-gray-900 dark:bg-white text-white dark:text-black rounded-xl hover:bg-gray-800 dark:hover:bg-white/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-sm cursor-pointer"
          >
            {isSubmitting ? 'Saving...' : 'Save'}
          </button>
        </div>
      </form>
    </Modal>
  );
}

export function ConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = 'Confirm'
}: {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmText?: string;
}) {
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  React.useEffect(() => {
    if (isOpen) setIsSubmitting(false);
  }, [isOpen]);

  const handleConfirm = async () => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    await onConfirm();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title}>
      <div className="space-y-6">
        <p className="text-gray-600 dark:text-white/70 text-sm">{message}</p>
        <div className="flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-gray-600 dark:text-white/70 hover:text-gray-900 dark:hover:text-white transition-colors cursor-pointer"
            disabled={isSubmitting}
          >
            Cancel
          </button>
          <button
            onClick={handleConfirm}
            className="px-4 py-2 text-sm font-medium bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-500/20 rounded-xl hover:bg-red-100 dark:hover:bg-red-500/20 transition-colors disabled:opacity-50 cursor-pointer"
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Processing...' : confirmText}
          </button>
        </div>
      </div>
    </Modal>
  );
}

export function AlertModal({
  isOpen,
  onClose,
  title,
  message,
}: {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  message: string;
}) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title}>
      <div className="space-y-6">
        <p className="text-gray-600 dark:text-white/70 text-sm">{message}</p>
        <div className="flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium bg-gray-100 dark:bg-white/10 text-gray-900 dark:text-white rounded-xl hover:bg-gray-200 dark:hover:bg-white/20 transition-colors cursor-pointer"
          >
            OK
          </button>
        </div>
      </div>
    </Modal>
  );
}

export function InfoModal({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="How to use RootBridge">
      <div className="space-y-6">
        <div className="space-y-4 text-sm text-gray-600 dark:text-white/70">
          <p><strong>Adding Relatives:</strong> Hover over a person card (or click it) to reveal the <span className="inline-flex items-center gap-1 bg-gray-100 dark:bg-white/10 px-1.5 py-0.5 rounded text-xs"><Plus className="w-3 h-3"/> Parent</span>, <span className="inline-flex items-center gap-1 bg-gray-100 dark:bg-white/10 px-1.5 py-0.5 rounded text-xs"><Plus className="w-3 h-3"/> Child</span>, and <span className="inline-flex items-center gap-1 bg-gray-100 dark:bg-white/10 px-1.5 py-0.5 rounded text-xs"><Plus className="w-3 h-3"/> Spouse</span> buttons.</p>
          <p><strong>Editing Details:</strong> Click on any person card to open the sidebar where you can edit their name, gender, dates, contact info, photo URL, and biography.</p>
          <p><strong>Auto-Layout:</strong> Click the Auto-Layout button in the bottom floating toolbar to automatically arrange all members and center the view.</p>
          <p><strong>Undo &amp; Auto-Save:</strong> Press <kbd className="px-1.5 py-0.5 bg-gray-100 dark:bg-white/10 rounded text-xs font-mono">⌘/Ctrl + Z</kbd> to undo changes. Changes auto-save after 5 seconds or immediately with <kbd className="px-1.5 py-0.5 bg-gray-100 dark:bg-white/10 rounded text-xs font-mono">⌘/Ctrl + S</kbd>.</p>
          <p><strong>Navigation:</strong> Click and drag the canvas to pan around. Scroll to zoom in and out, or press <kbd className="px-1.5 py-0.5 bg-gray-100 dark:bg-white/10 rounded text-xs font-mono">F</kbd> to fit the whole tree in view.</p>
        </div>
        <div className="flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium bg-gray-900 dark:bg-white text-white dark:text-black rounded-xl hover:bg-gray-800 dark:hover:bg-white/90 transition-colors cursor-pointer"
          >
            Got it
          </button>
        </div>
      </div>
    </Modal>
  );
}
