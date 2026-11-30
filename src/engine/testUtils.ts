import { evaluateRisk } from './model'
import type { PartyEstimate, PartyResult, RiskInput } from './types'

/** 테스트용: 자료 범위 안의 결과가 아니면 테스트를 실패시킨다. */
export function estimate(result: PartyResult): PartyEstimate {
  if (!result.inRange) throw new Error('자료 범위 밖의 결과')
  return result
}

/** 테스트용: 나와 상대가 모두 자료 범위 안에 있는 결과 */
export function evaluateInRange(input: RiskInput) {
  const r = evaluateRisk(input)
  return { ...r, me: estimate(r.me), other: estimate(r.other) }
}
