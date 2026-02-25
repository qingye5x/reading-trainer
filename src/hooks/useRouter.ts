import { useState, useEffect, useCallback } from 'react'

export interface RouteState {
  path: string
  params: Record<string, string>
}

function parseHash(): RouteState {
  const hash = window.location.hash.slice(1) || '/'
  const [pathname, search] = hash.split('?')
  const params: Record<string, string> = {}
  if (search) {
    new URLSearchParams(search).forEach((v, k) => {
      params[k] = v
    })
  }
  return { path: pathname || '/', params }
}

export function useRouter() {
  const [route, setRoute] = useState<RouteState>(parseHash)

  useEffect(() => {
    const handler = () => setRoute(parseHash())
    window.addEventListener('hashchange', handler)
    return () => window.removeEventListener('hashchange', handler)
  }, [])

  const navigate = useCallback((path: string, params?: Record<string, string>) => {
    let hash = path
    if (params && Object.keys(params).length > 0) {
      const search = new URLSearchParams(params).toString()
      hash = `${path}?${search}`
    }
    window.location.hash = hash
  }, [])

  const goBack = useCallback(() => {
    window.history.back()
  }, [])

  return { route, navigate, goBack }
}
