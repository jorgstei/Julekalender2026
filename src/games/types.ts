export interface GameProps {
  day: number
  solved: boolean
  onSolved: () => void
  /** Demo mode: overlay the correct answer without changing the player's progress. */
  showAnswer?: boolean
}
