export const WEEKDAYS = ['월', '화', '수', '목', '금', '토', '일']

// "월>> 치킨텐더샐러드/치킨샌드위치" 처럼 요일로 시작하는 줄 ("월요일 >>" 도 허용)
const DAY_LINE = /^\s*([월화수목금토일])(?:요일)?\s*>>\s*(.*)$/

const splitItems = (line) =>
  line
    .split(/[.,·]/)
    .map((s) => s.trim())
    .filter(Boolean)

/**
 * 입력 텍스트를 요일별 식단으로 변환합니다.
 *  - 요일 줄의 ">>" 뒤: "/" 로 나눠 아래쪽 칸(샐러드, 샌드위치 …)이 됩니다.
 *  - 다음 요일 줄까지의 나머지 줄: "." 으로 나눠 메인 메뉴가 됩니다.
 */
export function parseMenu(text) {
  const days = []
  let current = null

  for (const line of text.split(/\r?\n/)) {
    const m = line.match(DAY_LINE)
    if (m) {
      current = {
        day: m[1],
        extras: m[2]
          .split('/')
          .map((s) => s.trim())
          .filter(Boolean),
        mains: [],
      }
      days.push(current)
    } else if (current) {
      current.mains.push(...splitItems(line))
    }
  }

  return days
}

/** 해당 날짜가 속한 주의 월요일 */
export function mondayOf(date) {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate())
  const diff = (d.getDay() + 6) % 7 // 월=0 … 일=6
  d.setDate(d.getDate() - diff)
  return d
}

export function dateForDay(monday, day) {
  const d = new Date(monday)
  d.setDate(d.getDate() + WEEKDAYS.indexOf(day))
  return d
}

export const formatDay = (date, day) =>
  `${date.getMonth() + 1}월 ${String(date.getDate()).padStart(2, '0')}일(${day})`

export const toInputValue = (date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`

export const fromInputValue = (value) => {
  const [y, m, d] = value.split('-').map(Number)
  return new Date(y, m - 1, d)
}
