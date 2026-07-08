import { useEffect, useRef, useState } from 'react'
import * as echarts from 'echarts'
import { ChevronLeft, ChevronRight, Play, Pause, Swords } from 'lucide-react'
import './index.css'

function App() {
  const chartRef = useRef(null)
  const chartInstance = useRef(null)
  const [events, setEvents] = useState([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const currentIndexRef = useRef(currentIndex)
  const [mapLoaded, setMapLoaded] = useState(false)
  const [markerPos, setMarkerPos] = useState({ x: 0, y: 0 })
  const [showWarAnim, setShowWarAnim] = useState(false)
  const [isPlaying, setIsPlaying] = useState(false)
  const [playSpeed, setPlaySpeed] = useState(2)
  const [videoLoaded, setVideoLoaded] = useState(false)
  const [isVideoVisible, setIsVideoVisible] = useState(false)
  const [videoTop, setVideoTop] = useState(12)
  const [arrowTop, setArrowTop] = useState(300)

  useEffect(() => {
    currentIndexRef.current = currentIndex
  }, [currentIndex])

  useEffect(() => {
    if (!isPlaying || events.length === 0) return
    const interval = setInterval(() => {
      setCurrentIndex((i) => {
        if (i >= events.length - 1) {
          setIsPlaying(false)
          return i
        }
        return i + 1
      })
    }, playSpeed * 1000)
    return () => clearInterval(interval)
  }, [isPlaying, playSpeed, events.length])

  useEffect(() => {
    let disposed = false
    Promise.all([
      fetch('/china.json').then((r) => r.json()),
      fetch('/major_events_china.json').then((r) => r.json())
    ]).then(([chinaJson, data]) => {
      if (disposed) return
      echarts.registerMap('china', chinaJson)
      setEvents(data.events || [])
      setMapLoaded(true)
    })
    return () => {
      disposed = true
    }
  }, [])

  useEffect(() => {
    if (!mapLoaded || !chartRef.current || events.length === 0) return

    const chart = echarts.init(chartRef.current, null, { renderer: 'svg' })
    chartInstance.current = chart

    const option = {
      backgroundColor: 'transparent',
      tooltip: {
        trigger: 'item',
        backgroundColor: 'rgba(250,246,237,0.96)',
        borderColor: '#c7b9a1',
        borderWidth: 1,
        textStyle: { color: '#4a3f35' },
        formatter: () => {
          const ev = events[currentIndexRef.current]
          if (!ev) return ''
          return `<div style="max-width:240px;font-family:system-ui,Microsoft YaHei,sans-serif">
            <strong style="color:#8b4513">${ev.date}</strong><br/>
            <strong>${ev.event}</strong><br/>
            <span style="color:#6b5d4d">${ev.location}</span>
          </div>`
        }
      },
      geo: {
        map: 'china',
        roam: true,
        zoom: 1.45,
        center: [95, 35],
        label: { show: false },
        itemStyle: {
          areaColor: '#eaddc5',
          borderColor: '#4a3f35',
          borderWidth: 1.6
        },
        emphasis: {
          itemStyle: { areaColor: '#dcc7a5' },
          label: { show: false }
        }
      },
      series: [
        {
          type: 'effectScatter',
          coordinateSystem: 'geo',
          data: events.length > 0
            ? [
                {
                  name: events[currentIndexRef.current]?.event,
                  value: events[currentIndexRef.current]?.coordinates,
                  itemStyle: { color: '#b22222' }
                }
              ]
            : [],
          symbolSize: 22,
          rippleEffect: {
            brushType: 'stroke',
            scale: 3,
            period: 4
          }
        }
      ]
    }

    chart.setOption(option)

    const applyHandDrawnFilter = () => {
      const svg = chartRef.current?.querySelector('svg')
      if (svg) {
        svg.style.filter = 'url(#handdraw)'
      }
    }

    const updateActiveMarker = () => {
      const idx = currentIndexRef.current
      const ev = events[idx]
      if (!ev) return
      try {
        const point = chart.convertToPixel({ geoIndex: 0 }, ev.coordinates)
        if (point && point[0] != null && point[1] != null) {
          setMarkerPos({ x: point[0], y: point[1] })
          setShowWarAnim(ev.is_war)
        }
      } catch {
        // ignore
      }
    }

    const updateVideoPosition = () => {
      try {
        const northPoint = chart.convertToPixel({ geoIndex: 0 }, [122.5, 53.563269])
        if (northPoint && northPoint[1] != null) {
          // -2px offset — decrease this number to move UP, increase to move DOWN
          setVideoTop(Math.round(northPoint[1]) - 2)
        }
      } catch {
        // ignore
      }
    }

    const updateArrowPosition = () => {
      try {
        const taiwanPoint = chart.convertToPixel({ geoIndex: 0 }, [121, 23])
        if (taiwanPoint && taiwanPoint[1] != null) {
          setArrowTop(Math.round(taiwanPoint[1]))
        }
      } catch {
        // ignore
      }
    }

    chart.on('finished', () => {
      applyHandDrawnFilter()
      updateActiveMarker()
      updateVideoPosition()
      updateArrowPosition()
    })
    chart.on('geoRoam', () => {
      updateActiveMarker()
      updateVideoPosition()
      updateArrowPosition()
    })

    const handleResize = () => {
      chart.resize()
      updateActiveMarker()
      updateVideoPosition()
      updateArrowPosition()
    }
    window.addEventListener('resize', handleResize)

    setTimeout(() => {
      applyHandDrawnFilter()
      updateActiveMarker()
      updateVideoPosition()
      updateArrowPosition()
    }, 0)

    return () => {
      window.removeEventListener('resize', handleResize)
      chart.dispose()
      chartInstance.current = null
    }
  }, [mapLoaded, events])

  useEffect(() => {
    if (!chartInstance.current) return
    const chart = chartInstance.current
    const ev = events[currentIndex]
    if (!ev) return

    chart.setOption({
      series: [
        {
          data: [
            {
              name: ev.event,
              value: ev.coordinates,
              itemStyle: { color: '#b22222' }
            }
          ],
          symbolSize: 22
        }
      ]
    })

    try {
      const point = chart.convertToPixel({ geoIndex: 0 }, ev.coordinates)
      if (point && point[0] != null && point[1] != null) {
        setMarkerPos({ x: point[0], y: point[1] })
        setShowWarAnim(ev.is_war)
      }
    } catch {
      // ignore
    }

    setVideoLoaded(false)
    setIsVideoVisible(false)
  }, [currentIndex, events])

  const currentEvent = events[currentIndex]

  const goPrev = () => setCurrentIndex((i) => Math.max(0, i - 1))
  const goNext = () => setCurrentIndex((i) => Math.min(events.length - 1, i + 1))

  return (
    <div className="app">
      <svg width="0" height="0" aria-hidden="true" style={{ position: 'absolute' }}>
        <defs>
          <filter id="handdraw" x="-20%" y="-20%" width="140%" height="140%">
            <feTurbulence type="fractalNoise" baseFrequency="0.018" numOctaves="3" result="noise" />
            <feDisplacementMap in="SourceGraphic" in2="noise" scale="3.2" xChannelSelector="R" yChannelSelector="G" />
          </filter>
          <filter id="ink" x="-20%" y="-20%" width="140%" height="140%">
            <feTurbulence type="fractalNoise" baseFrequency="0.025" numOctaves="3" result="noise" />
            <feDisplacementMap in="SourceGraphic" in2="noise" scale="1.8" xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </defs>
      </svg>

      <header className="header">
        <h1>中国历史重大事件地图</h1>
      </header>

      <main className="main">
        <section className="map-section">
          <div className="chart-wrapper paper">
            <div ref={chartRef} className="chart" />
            {showWarAnim && (
              <div
                className="war-animation"
                style={{
                  left: `${markerPos.x - 44}px`,
                  top: `${markerPos.y - 14}px`
                }}
                aria-hidden="true"
              >
                <Swords className="war-icon" size={22} />
                <span className="war-spark war-spark-1" />
                <span className="war-spark war-spark-2" />
                <span className="war-spark war-spark-3" />
              </div>
            )}
            {currentEvent?.bilibili_url && (
              <div className="video-player" style={{ top: `${videoTop}px` }}>
                {currentEvent.bilibili_cover && !isVideoVisible && (
                  <button
                    className="video-cover-btn"
                    type="button"
                    onClick={() => setIsVideoVisible(true)}
                    aria-label="播放视频"
                  >
                    <img
                      className="video-cover-img"
                      src={currentEvent.bilibili_cover}
                      alt={currentEvent.event}
                      referrerPolicy="no-referrer"
                    />
                    <div className="play-overlay">
                      <Play size={36} />
                    </div>
                  </button>
                )}
                {!currentEvent.bilibili_cover && !isVideoVisible && (
                  <button
                    className="video-cover-btn"
                    type="button"
                    onClick={() => setIsVideoVisible(true)}
                    aria-label="加载视频"
                    style={{ height: '100%', width: '100%' }}
                  >
                    <div className="video-loading" style={{ position: 'static', height: '100%' }}>
                      <span>点击加载视频</span>
                    </div>
                  </button>
                )}
                <div
                  className="video-iframe-wrap"
                  style={{
                    opacity: isVideoVisible ? 1 : 0.01,
                    pointerEvents: isVideoVisible ? 'auto' : 'none'
                  }}
                >
                  {!videoLoaded && (
                    <div className="video-loading">
                      <span>视频加载中…</span>
                    </div>
                  )}
                  <iframe
                    src={`${currentEvent.bilibili_url}&danmaku=0`}
                    title={currentEvent.event}
                    allow="autoplay"
                    allowFullScreen
                    onLoad={() => setVideoLoaded(true)}
                    style={{ opacity: videoLoaded ? 1 : 0 }}
                  />
                </div>
              </div>
            )}
            <button
              type="button"
              className="map-arrow map-arrow-left"
              style={{ top: `${arrowTop}px` }}
              onClick={goPrev}
              disabled={currentIndex === 0}
              aria-label="上一个事件"
            >
              <ChevronLeft size={40} strokeWidth={6} />
            </button>
            <button
              type="button"
              className="map-arrow map-arrow-right"
              style={{ top: `${arrowTop}px` }}
              onClick={goNext}
              disabled={currentIndex === events.length - 1}
              aria-label="下一个事件"
            >
              <ChevronRight size={40} strokeWidth={6} />
            </button>
          </div>

          <div className="timeline">
            <button
              type="button"
              className="play-btn"
              onClick={() => setIsPlaying((p) => !p)}
              aria-label={isPlaying ? '暂停' : '播放'}
            >
              {isPlaying ? <Pause size={18} /> : <Play size={18} />}
            </button>

            <div className="speed-selector">
              {[1, 2, 3].map((s) => (
                <button
                  key={s}
                  type="button"
                  className={`speed-btn ${playSpeed === s ? 'active' : ''}`}
                  onClick={() => setPlaySpeed(s)}
                  aria-label={`${s}秒间隔`}
                >
                  {s}s
                </button>
              ))}
            </div>

            <div className="slider-wrap">
              <input
                type="range"
                min={0}
                max={events.length > 0 ? events.length - 1 : 0}
                value={currentIndex}
                onChange={(e) => setCurrentIndex(Number(e.target.value))}
                aria-label="事件时间轴"
              />
              <div className="timeline-meta">
                <span className="event-index">
                  {currentIndex + 1} / {events.length}
                </span>
                {currentEvent && (
                  <span className="event-year">{currentEvent.date}</span>
                )}
              </div>
            </div>
          </div>
        </section>

        <aside className="sidebar">
          {currentEvent ? (
            <div className="card">
              <div className="card-header">
                <h2>{currentEvent.event}</h2>
                {currentEvent.is_war && (
                  <span className="war-badge">
                    <Swords size={14} />
                    战争
                  </span>
                )}
              </div>

              <dl className="detail-list">
                <div className="detail-row">
                  <dt>年代</dt>
                  <dd>{currentEvent.date}</dd>
                </div>
                <div className="detail-row">
                  <dt>地点</dt>
                  <dd>{currentEvent.location}</dd>
                </div>
                <div className="detail-row">
                  <dt>事件</dt>
                  <dd>{currentEvent.event}</dd>
                </div>
                <div className="detail-row">
                  <dt>详情</dt>
                  <dd>{currentEvent.description}</dd>
                </div>
                <div className="detail-row">
                  <dt>主要人物</dt>
                  <dd className="figures">
                    {currentEvent.key_figures.map((f) => (
                      <span className="figure-tag" key={f}>
                        {f}
                      </span>
                    ))}
                  </dd>
                </div>
              </dl>
            </div>
          ) : (
            <div className="card loading">加载中…</div>
          )}
        </aside>
      </main>
    </div>
  )
}

export default App
