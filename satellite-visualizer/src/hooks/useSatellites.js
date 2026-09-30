// src/hooks/useSatellites.js
import { useEffect, useRef, useState } from 'react'
import { fetchMultipleTLEs, fetchGroupTLEs } from '../utils/fetchTLE'
import { getCurrentPosition } from '../utils/orbitalMath'

/**
 * Fetches TLEs once on mount, then recomputes every satellite's position
 * on a timer. TLEs stay valid for days, so we only fetch once; the
 * recomputation is pure local math.
 *
 * @param {{ ids?: number[], group?: string }} source
 *        Either a list of NORAD IDs or a CelesTrak group name.
 *        Define it OUTSIDE your component so its reference is stable.
 * @param {number} intervalMs  how often to recompute positions
 */
export function useSatellites(source, intervalMs = 1000) {
  const [positions, setPositions] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // Ref so the interval can read the TLEs without being recreated.
  const tlesRef = useRef([])

  useEffect(() => {
    let cancelled = false
    let intervalId

    async function start() {
      try {
        const tles = source.group
          ? await fetchGroupTLEs(source.group)
          : await fetchMultipleTLEs(source.ids)
        if (cancelled) return

        tlesRef.current = tles
        setLoading(false)

        const recompute = () => {
          const next = tlesRef.current
            .map(getCurrentPosition)
            .filter(Boolean) // drop any that failed to propagate
          setPositions(next)
        }

        recompute() // run immediately so nothing pops in a second late
        intervalId = setInterval(recompute, intervalMs)
      } catch (err) {
        if (!cancelled) {
          setError(err)
          setLoading(false)
        }
      }
    }

    start()

    // Cleanup: avoids leaking intervals on hot reload / unmount
    return () => {
      cancelled = true
      if (intervalId) clearInterval(intervalId)
    }
  }, [source, intervalMs])

  return { positions, loading, error }
}