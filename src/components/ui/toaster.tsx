import * as React from 'react'
import { sonner } from 'sonner'
import { Toaster as SonnerToaster, type ToastProps } from 'sonner'

export type { ToastProps }

export function Toaster(props: ToastProps) {
  return <SonnerToaster {...props} />
}

export { sonner }
