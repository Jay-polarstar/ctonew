import { describe, it, expect } from 'vitest'
import { applyReview } from '../src/services/scheduler'

describe('applyReview', () => {
  it('resets card to interval 1 after low grade', () => {
    const card = {
      easeFactor: 2.5,
      interval: 10,
      repetition: 3
    } as any

    const result = applyReview(card, 2)

    expect(result.repetition).toBe(0)
    expect(result.interval).toBe(1)
  })

  it('increases interval after grade >= 3', () => {
    const card = {
      easeFactor: 2.5,
      interval: 1,
      repetition: 1
    } as any

    const result = applyReview(card, 4)

    expect(result.repetition).toBe(2)
    expect(result.interval).toBeGreaterThan(1)
  })

  it('adjusts ease factor based on grade', () => {
    const card = {
      easeFactor: 2.5,
      interval: 6,
      repetition: 2
    } as any

    const lowGrade = applyReview(card, 2)
    expect(lowGrade.easeFactor).toBeLessThan(card.easeFactor)

    const highGrade = applyReview(card, 5)
    expect(highGrade.easeFactor).toBeGreaterThanOrEqual(card.easeFactor)
  })
})
