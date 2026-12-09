interface FrontendEnv {
  apiBaseUrl: string
  supabaseUrl: string
  supabaseAnonKey: string
}

function readRequiredEnv(name: string): string {
  const value = import.meta.env[name as keyof ImportMetaEnv]
  const trimmed = typeof value === 'string' ? value.trim() : ''

  if (!trimmed) {
    throw new Error(`Missing required environment variable: ${name}`)
  }

  return trimmed
}

function validateHttpUrl(name: string, value: string): string {
  try {
    const url = new URL(value)
    if (url.protocol !== 'http:' && url.protocol !== 'https:') {
      throw new Error('unsupported protocol')
    }
  } catch {
    throw new Error(`${name} must be a valid HTTP(S) URL`)
  }

  return value.replace(/\/$/, '')
}

const apiBaseUrl = validateHttpUrl(
  'VITE_API_BASE_URL',
  readRequiredEnv('VITE_API_BASE_URL'),
)
const supabaseUrl = validateHttpUrl(
  'VITE_SUPABASE_URL',
  readRequiredEnv('VITE_SUPABASE_URL'),
)
const supabaseAnonKey = readRequiredEnv('VITE_SUPABASE_ANON_KEY')

if (
  supabaseAnonKey === 'your-anon-public-key' ||
  supabaseAnonKey.startsWith('your-')
) {
  throw new Error(
    'VITE_SUPABASE_ANON_KEY is not configured; set the public anon key from Supabase',
  )
}

export const env: FrontendEnv = {
  apiBaseUrl,
  supabaseUrl,
  supabaseAnonKey,
}
