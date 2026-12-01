import * as React from 'react'

import { type ToastProps, toast as sonnerToast } from 'sonner'

export type { ToastActionElement, ToastProps } from 'sonner'

const TOAST_LIMIT = 5
const TOAST_REMOVE_DELAY = 1_000_000

type ToasterToast = ToastProps & {
  id: string
  title?: React.ReactNode
  description?: React.ReactNode
  action?: React.ReactNode
}

const actionTypes = {
  ADD_TOAST: 'ADD_TOAST',
  UPDATE_TOAST: 'UPDATE_TOAST',
  DISMISS_TOAST: 'DISMISS_TOAST',
  REMOVE_TOAST: 'REMOVE_TOAST',
} as const

let count = 0

function genId() {
  count = (count + 1) % Number.MAX_SAFE_INTEGER
  return count.toString()
}

type State = {
  toasts: ToasterToast[]
}

type ActionType = typeof actionTypes

type Action =
  | { type: ActionType['ADD_TOAST']; toast: ToasterToast }
  | { type: ActionType['UPDATE_TOAST']; toast: Partial<ToasterToast> }
  | { type: ActionType['DISMISS_TOAST']; toastId?: ToasterToast['id'] }
  | { type: ActionType['REMOVE_TOAST']; toastId?: ToasterToast['id'] }

interface ToastState {
  dispatch: (action: Action) => void
  toasts: ToasterToast[]
}

const toastTimeouts = new Map<string, ReturnType<typeof setTimeout>>()

const removeToasterToast = (dispatch: (action: Action) => void) => {
  return (toastId: string) => {
    clearTimeout(toastTimeouts.get(toastId))
    toastTimeouts.delete(toastId)
    dispatch({ type: actionTypes.REMOVE_TOAST, toastId })
  }
}

const reducer = (state: ToastState, action: Action): ToastState => {
  switch (action.type) {
    case actionTypes.ADD_TOAST:
      return {
        ...state,
        toasts: [action.toast, ...state.toasts].slice(0, TOAST_LIMIT),
      }
    case actionTypes.UPDATE_TOAST:
      return {
        ...state,
        toasts: state.toasts.map((t) =>
          t.id === action.toast.id ? { ...t, ...action.toast } : t,
        ),
      }
    case actionTypes.DISMISS_TOAST: {
      const { toastId } = action
      if (toastId) {
        const timeout = setTimeout(() => {
          removeToasterToast(state.dispatch)(toastId)
        }, 1000)
        toastTimeouts.set(toastId, timeout)
      } else {
        state.toasts.forEach((t) => {
          const timeout = setTimeout(() => {
            removeToasterToast(state.dispatch)(t.id)
          }, TOAST_REMOVE_DELAY)
          toastTimeouts.set(t.id, timeout)
        })
      }
      return state
    }
    case actionTypes.REMOVE_TOAST:
      if (action.toastId === undefined) {
        return { ...state, toasts: [] }
      }
      return {
        ...state,
        toasts: state.toasts.filter((t) => t.id !== action.toastId),
      }
  }
}

function useToast() {
  const [state, dispatch] = React.useReducer(reducer, {
    toasts: [],
  } as ToastState)

  const toast = React.useCallback(
    (props: ToastProps) => {
      const id = genId()
      const update = (newProps: Partial<ToasterToast>) =>
        dispatch({ type: actionTypes.UPDATE_TOAST, toast: { ...newProps, id } })
      const dismiss = () => dispatch({ type: actionTypes.DISMISS_TOAST, toastId: id })

      sonnerToast(id as unknown as string, {
        ...props,
        id,
        onDismiss: (dismissedId) => {
          dispatch({ type: actionTypes.DISMISS_TOAST, toastId: dismissedId })
          props.onDismiss?.(dismissedId)
        },
        onAutoClose: (closedId) => {
          dispatch({ type: actionTypes.DISMISS_TOAST, toastId: closedId })
          props.onAutoClose?.(closedId)
        },
      } as any)
      dispatch({
        type: actionTypes.ADD_TOAST,
        toast: { ...props, id, title: props.title, description: props.description, action: props.action },
      })
      return { id, dismiss, update }
    },
    [],
  )

  return {
    ...state,
    toast,
    dismiss: (toastId?: string) =>
      dispatch({ type: actionTypes.DISMISS_TOAST, toastId }),
  }
}

export { useToast, type ToasterToast }
