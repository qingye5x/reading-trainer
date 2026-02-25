import React from 'react'

interface ModalProps {
  open: boolean
  onClose: () => void
  children: React.ReactNode
  title?: string
}

export function Modal({ open, onClose, children, title }: ModalProps) {
  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative bg-bg-card rounded-2xl shadow-xl p-6 w-full max-w-md max-h-[80vh] overflow-y-auto animate-pop-in">
        {title && (
          <h3 className="text-lg font-bold mb-4">{title}</h3>
        )}
        {children}
      </div>
    </div>
  )
}
