// src/utils/fetchTLE.js
// Loads TLE data saved in public/tle (updated by a GitHub Action from CelesTrak).

// Single satellite by NORAD catalog number.
export async function fetchTLE(noradId) {
  const response = await fetch(`/tle/${noradId}.txt`)
  if (!response.ok) {
    throw new Error(`Failed to fetch TLE for ${noradId}: ${response.status}`)
  }

  const text = await response.text()
  const [name, line1, line2] = text.trim().split('\n').map((l) => l.trim())

  return { name, line1, line2 }
}

// Several satellites in parallel. A failed one is skipped instead of
// crashing the whole batch.
export async function fetchMultipleTLEs(noradIds) {
  const results = await Promise.allSettled(noradIds.map((id) => fetchTLE(id)))

  return results
    .filter((r) => {
      if (r.status === 'rejected') {
        console.warn('TLE fetch failed:', r.reason)
        return false
      }
      return true
    })
    .map((r) => r.value)
}

// A whole group from one saved file.
// Each group you use must also be downloaded by the GitHub Action.
export async function fetchGroupTLEs(group) {
  const response = await fetch(`/tle/${group}.txt`)
  if (!response.ok) {
    throw new Error(`Failed to fetch group ${group}: ${response.status}`)
  }

  const lines = (await response.text())
    .trim()
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean)

  // File repeats: name, line1, line2, name, line1, line2, ...
  const tles = []
  for (let i = 0; i + 2 < lines.length; i += 3) {
    tles.push({ name: lines[i], line1: lines[i + 1], line2: lines[i + 2] })
  }
  return tles
}
