import { useEffect } from 'react'

/**
 * 주행 중 화면이 자동으로 꺼지지 않도록 Screen Wake Lock을 요청한다.
 * 미지원 브라우저나 배터리 절약 모드 등에서 거절되면 조용히 무시한다.
 */
export function useWakeLock(active = true): void {
  useEffect(() => {
    if (!active) return
    if (typeof navigator === 'undefined' || !('wakeLock' in navigator)) return

    let sentinel: WakeLockSentinel | null = null
    let cancelled = false

    const acquire = () => {
      if (cancelled || document.visibilityState !== 'visible') return
      navigator.wakeLock
        .request('screen')
        .then((s) => {
          if (cancelled) {
            void s.release().catch(() => {})
            return
          }
          sentinel = s
        })
        .catch(() => {
          // 권한 없음·배터리 절약 모드 등에서는 기본 화면 설정을 유지한다.
        })
    }

    acquire()
    const onVisibility = () => {
      if (document.visibilityState === 'visible') acquire()
    }
    document.addEventListener('visibilitychange', onVisibility)

    return () => {
      cancelled = true
      document.removeEventListener('visibilitychange', onVisibility)
      void sentinel?.release().catch(() => {})
      sentinel = null
    }
  }, [active])
}
