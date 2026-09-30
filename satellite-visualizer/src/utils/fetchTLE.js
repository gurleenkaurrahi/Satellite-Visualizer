// src/utils/fetchTLE.js
// Fetches TLE data from CelesTrak.

const BASE = 'https://celestrak.org/NORAD/elements/gp.php'

// Single satellite by NORAD catalog number.
export async function fetchTLE(noradId) {
  const response = await fetch(`${BASE}?CATNR=${noradId}&FORMAT=tle`)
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

// A whole CelesTrak group in one request.
// Groups: 'stations', 'visual', 'weather', 'resource', 'science', ...
export async function fetchGroupTLEs(group) {
  const response = await fetch(`${BASE}?GROUP=${group}&FORMAT=tle`)
  if (!response.ok) {
    throw new Error(`Failed to fetch group ${group}: ${response.status}`)
  }

  const lines = (await response.text())
    .trim()
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean)

  // Response repeats: name, line1, line2, name, line1, line2, ...
  const tles = []
  for (let i = 0; i + 2 < lines.length; i += 3) {
    tles.push({ name: lines[i], line1: lines[i + 1], line2: lines[i + 2] })
  }
  return tles
}