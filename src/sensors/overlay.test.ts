import { describe, expect, it } from 'vitest'
import { isFloatingOverlayRunning, isOverlaySupported, startFloatingOverlay } from './overlay'

describe('overlay', () => {
  it('일반 웹 브라우저 환경에서는 타 앱 위 오버레이를 지원하지 않는다', async () => {
    expect(isOverlaySupported()).toBe(false)
    await expect(isFloatingOverlayRunning()).resolves.toBe(false)
    await expect(
      startFloatingOverlay({
        speedKmh: 20,
        riderKg: 70,
        riderAge: 39,
        bike: 'road',
        target: 'car',
      }),
    ).resolves.toBe('unsupported')
  })
})
