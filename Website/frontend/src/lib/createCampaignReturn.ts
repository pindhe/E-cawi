const STORAGE_KEY = 'ilacaawi:createCampaignReturnTo'

export function saveCreateCampaignReturnPath(path: string) {
  if (!path || path === '/campaigns/create' || path.startsWith('/login')) return
  sessionStorage.setItem(STORAGE_KEY, path)
}

export function getCreateCampaignReturnPath(fallback = '/'): string {
  return sessionStorage.getItem(STORAGE_KEY) || fallback
}

export function clearCreateCampaignReturnPath() {
  sessionStorage.removeItem(STORAGE_KEY)
}

export function buildCurrentPath(pathname: string, search = '', hash = '') {
  return `${pathname}${search}${hash}`
}
