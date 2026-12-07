import { useMemo, useRef, useState } from 'react'
import { toPng } from 'html-to-image'
import {
  parseMenu,
  mondayOf,
  dateForDay,
  formatDay,
  toInputValue,
  fromInputValue,
} from './parseMenu'

const SAMPLE_MENU = `월>> 치킨텐더샐러드/치킨샌드위치
제육볶음. 양배추찜. 청국장
메추리장조림. 버섯볶음. 무생채. 모듬야채지

화>> 가리비관자샐러드/크래미샌드위치
함박폭찹스테이크. 카레. 미역국
단감김치. 옥수수햄전. 봄동무침
꽈리멸치볶음

수>> 닭가슴살샐러드/당근라페샌드위치
닭갈비. 콩나물겨자냉채. 보리새우무국
우유볼튀김. 열무된장무침. 소고기장조림
무말랭이

목>> 아보카도새우샐러드/참치마요샌드위치
훈제오리김치볶음. 깻잎육전. 봄동된장국
과일야채샐러드. 랍스터볼조림. 명엽채볶음
쌈무

금>> 포두부샐러드/에그마요샌드위치
마파두부. 미니만두카츠. 순두부짬뽕
쏘세지케찹볶음. 궁채들깨무침. 감자송편
짜사이무침`

const SAMPLE_NOTICE = `주문 가능 시간
식사주문 : 전날 오후 6시까지
샌드위치/샐러드 : 전날 오후 6시까지 주문 가능
재료수급에 따라 다른 메뉴로 대체될 수 있습니다
♥ 감사합니다 ♥`

const SAMPLE_FOOTER = `당일 추가 주문 : 오전 9시 00분까지
당일 주문 취소 : 절대불가`

const THEMES = [
  { id: 'coral', name: '코랄', color: '#ff7b7b' },
  { id: 'green', name: '그린', color: '#3aa76d' },
  { id: 'blue', name: '블루', color: '#4f86f7' },
  { id: 'mustard', name: '머스타드', color: '#f0a32e' },
  { id: 'purple', name: '라벤더', color: '#9b7bf0' },
]

const lines = (text) => text.split(/\r?\n/).filter((l) => l.trim())

/** "라벨 : 내용" → [라벨, 내용] / 콜론이 없으면 [null, 전체] */
const splitLabel = (text) => {
  const idx = text.indexOf(':')
  if (idx === -1) return [null, text.trim()]
  return [text.slice(0, idx).trim(), text.slice(idx + 1).trim()]
}

const extraIcon = (text) => {
  if (text.includes('샐러드')) return '🥗'
  if (text.includes('샌드위치')) return '🥪'
  return '🍱'
}

const pad = (n) => String(n).padStart(2, '0')

export default function App() {
  const [menuText, setMenuText] = useState(SAMPLE_MENU)
  const [noticeText, setNoticeText] = useState(SAMPLE_NOTICE)
  const [footerText, setFooterText] = useState(SAMPLE_FOOTER)
  const [heading, setHeading] = useState('WEEKLY MENU')
  const [theme, setTheme] = useState('coral')
  const [highlightFirst, setHighlightFirst] = useState(true)
  const [weekStart, setWeekStart] = useState(() => toInputValue(mondayOf(new Date())))
  const [downloading, setDownloading] = useState(false)
  const boardRef = useRef(null)

  const days = useMemo(() => parseMenu(menuText), [menuText])
  const monday = useMemo(() => mondayOf(fromInputValue(weekStart)), [weekStart])
  const extraRows = Math.max(0, ...days.map((d) => d.extras.length))

  const first = days[0]
  const last = days[days.length - 1]
  const range = first
    ? `${formatDay(dateForDay(monday, first.day), first.day)} ~ ${formatDay(dateForDay(monday, last.day), last.day)}`
    : ''

  const [noticeTitle, ...noticeRest] = lines(noticeText)
  const footerLines = lines(footerText)

  const handleDownload = async () => {
    if (!boardRef.current) return
    setDownloading(true)
    try {
      await document.fonts.ready
      const dataUrl = await toPng(boardRef.current, { pixelRatio: 2, cacheBust: true })
      const a = document.createElement('a')
      a.href = dataUrl
      a.download = `식단표_${range.replace(/\s/g, '').replace('~', '-') || 'menu'}.png`
      a.click()
    } catch (err) {
      console.error(err)
      alert('이미지 저장에 실패했습니다.')
    } finally {
      setDownloading(false)
    }
  }

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <span className="brand-icon">🍱</span>
          <div>
            <strong>식단표 메이커</strong>
            <small>붙여넣고, 확인하고, 이미지로 저장하세요</small>
          </div>
        </div>
        <button className="btn-primary" onClick={handleDownload} disabled={downloading || days.length === 0}>
          {downloading ? '저장 중…' : '⬇  이미지 다운로드'}
        </button>
      </header>

      <section className="editor">
        <div className="panel panel-menu">
          <div className="panel-head">
            <h2>식단 입력</h2>
            <button className="btn-ghost" onClick={() => setMenuText('')}>
              비우기
            </button>
          </div>
          <p className="hint">
            <code>월&gt;&gt; 샐러드/샌드위치</code> 다음 줄부터 메인 메뉴를 <code>.</code> 으로 구분해 적어주세요.
          </p>
          <textarea value={menuText} onChange={(e) => setMenuText(e.target.value)} spellCheck={false} />
        </div>

        <div className="panel">
          <h2>표 설정</h2>

          <div className="field-row">
            <label className="field">
              <span>상단 문구</span>
              <input value={heading} onChange={(e) => setHeading(e.target.value)} />
            </label>
            <label className="field">
              <span>주 시작일</span>
              <input
                type="date"
                value={weekStart}
                onChange={(e) => e.target.value && setWeekStart(e.target.value)}
              />
            </label>
          </div>

          <div className="field">
            <span>테마 색상</span>
            <div className="swatches">
              {THEMES.map((t) => (
                <button
                  key={t.id}
                  className={`swatch ${theme === t.id ? 'active' : ''}`}
                  style={{ '--c': t.color }}
                  onClick={() => setTheme(t.id)}
                  title={t.name}
                >
                  <i />
                  {t.name}
                </button>
              ))}
            </div>
          </div>

          <label className="check">
            <input type="checkbox" checked={highlightFirst} onChange={(e) => setHighlightFirst(e.target.checked)} />
            첫 번째 메뉴(메인 요리) 강조
          </label>

          <label className="field">
            <span>
              주문 안내 <em>첫 줄은 제목, "라벨 : 내용" 형식 지원</em>
            </span>
            <textarea value={noticeText} onChange={(e) => setNoticeText(e.target.value)} rows={5} />
          </label>

          <label className="field">
            <span>하단 안내</span>
            <textarea value={footerText} onChange={(e) => setFooterText(e.target.value)} rows={2} />
          </label>
        </div>
      </section>

      <section className="preview">
        <div className={`board theme-${theme}`} ref={boardRef}>
          <div className="board-header">
            <div>
              {heading && <p className="eyebrow">{heading}</p>}
              <h1>{range || '식단을 입력하세요'}</h1>
            </div>
            <div className="badge">
              <span>🍽️</span>
              이번 주 식단
            </div>
          </div>

          {days.length > 0 && (
            <div
              className="days"
              style={{
                gridTemplateColumns: `repeat(${days.length}, 1fr)`,
                gridTemplateRows: `auto 1fr${' auto'.repeat(extraRows)}`,
              }}
            >
              {days.map((d, i) => {
                const date = dateForDay(monday, d.day)
                return (
                  <article key={i} className="day-card" style={{ gridRow: `span ${2 + extraRows}` }}>
                    <div className="day-head">
                      <strong>{d.day}요일</strong>
                      <span>
                        {pad(date.getMonth() + 1)}.{pad(date.getDate())}
                      </span>
                    </div>
                    <ul className="day-main">
                      {d.mains.map((item, j) => (
                        <li key={j} className={highlightFirst && j === 0 ? 'star' : ''}>
                          {item}
                        </li>
                      ))}
                    </ul>
                    {Array.from({ length: extraRows }, (_, r) => (
                      <div key={r} className="day-extra">
                        {d.extras[r] && (
                          <>
                            <span className="extra-icon">{extraIcon(d.extras[r])}</span>
                            {d.extras[r]}
                          </>
                        )}
                      </div>
                    ))}
                  </article>
                )
              })}
            </div>
          )}

          {(noticeTitle || footerLines.length > 0) && (
            <div className="info">
              {noticeTitle && (
                <div className="notice">
                  <h3>
                    <span className="clock">⏰</span>
                    {noticeTitle}
                  </h3>
                  <ul>
                    {noticeRest.map((l, i) => {
                      const [label, value] = splitLabel(l)
                      return label ? (
                        <li key={i} className="kv">
                          <span className="k">{label}</span>
                          <span className="v">{value}</span>
                        </li>
                      ) : (
                        <li key={i} className="note">
                          {value}
                        </li>
                      )
                    })}
                  </ul>
                </div>
              )}

              {footerLines.length > 0 && (
                <div className="rules">
                  {footerLines.map((l, i) => {
                    const [label, value] = splitLabel(l)
                    return (
                      <div key={i} className="rule">
                        {label && <span className="k">{label}</span>}
                        <span className="v">{value}</span>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
