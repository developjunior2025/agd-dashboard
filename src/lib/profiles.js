const STORAGE_KEY = 'agd-profiles-v1'

function toSlug(name) {
  return name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

export function getAllProfiles() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')
  } catch {
    return []
  }
}

export function getProfileByOwner(ownerId) {
  return getAllProfiles().find(p => p.ownerId === ownerId) ?? null
}

export function getProfileBySlug(slug) {
  return getAllProfiles().find(p => p.slug === slug) ?? null
}

export function saveProfile(profile) {
  const all = getAllProfiles()
  const idx = all.findIndex(p => p.ownerId === profile.ownerId)
  if (idx >= 0) all[idx] = profile
  else all.push(profile)
  localStorage.setItem(STORAGE_KEY, JSON.stringify(all))
}

export function buildProfile(form, user, existing) {
  const slug = existing?.slug ?? (toSlug(form.name) || `operador-${user.id}`)
  return {
    ownerId:     user.id,
    createdAt:   existing?.createdAt ?? new Date().toISOString(),
    id:          existing?.id ?? user.id,
    name:        form.name,
    slug,
    type:        form.type,
    city:        form.city,
    address:     form.address,
    phone:       form.phone,
    description: form.description,
    services:    form.services,
    capacityM2:  form.capacityM2,
    scaleTon:    form.scaleTon,
    lat:         form.lat ? parseFloat(form.lat) : undefined,
    lng:         form.lng ? parseFloat(form.lng) : undefined,
    imageUrl:    form.imageUrls[0] || undefined,
    images:      form.imageUrls.filter(Boolean),
    verified:    false,
    featured:    false,
    rating:      existing?.rating ?? 0,
    reviewCount: existing?.reviewCount ?? 0,
    reviews:     existing?.reviews ?? [],
  }
}
