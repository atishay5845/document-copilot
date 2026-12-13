export type ChatIconName =
  | 'arrow-up'
  | 'book'
  | 'close'
  | 'menu'
  | 'message'
  | 'plus'
  | 'search'
  | 'sparkles'
  | 'stop'
  | 'sign-out'

interface ChatIconProps {
  name: ChatIconName
  size?: number
}

export function ChatIcon({ name, size = 18 }: ChatIconProps) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {name === 'arrow-up' && (
        <>
          <path d="M12 19V5" />
          <path d="m6 11 6-6 6 6" />
        </>
      )}
      {name === 'book' && (
        <>
          <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 0 4 22z" />
          <path d="M4 5.5v14A2.5 2.5 0 0 1 6.5 17H20" />
          <path d="M8 7h8M8 11h6" />
        </>
      )}
      {name === 'close' && (
        <>
          <path d="m18 6-12 12M6 6l12 12" />
        </>
      )}
      {name === 'menu' && (
        <>
          <path d="M4 6h16M4 12h16M4 18h16" />
        </>
      )}
      {name === 'message' && (
        <>
          <path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8A8.5 8.5 0 0 1 8.7 3.9a8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8z" />
          <path d="M8 12h8M8 8.5h5" />
        </>
      )}
      {name === 'plus' && (
        <>
          <path d="M12 5v14M5 12h14" />
        </>
      )}
      {name === 'search' && (
        <>
          <circle cx="10.8" cy="10.8" r="6.8" />
          <path d="m16 16 4 4" />
        </>
      )}
      {name === 'sparkles' && (
        <>
          <path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z" />
          <path d="m19 14 .9 2.1L22 17l-2.1.9L19 20l-.9-2.1L16 17l2.1-.9zM5 3l.7 1.3L7 5l-1.3.7L5 7l-.7-1.3L3 5l1.3-.7z" />
        </>
      )}
      {name === 'stop' && <rect x="6" y="6" width="12" height="12" rx="2" />}
      {name === 'sign-out' && (
        <>
          <path d="M10 17l5-5-5-5M15 12H3" />
          <path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6" />
        </>
      )}
    </svg>
  )
}
