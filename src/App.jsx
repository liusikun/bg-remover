import { useState, useRef, useCallback, useEffect } from 'react'

const Star = ({ delay, left, top, size }) => (
  <div 
    className="star" 
    style={{ 
      '--dur': `${2 + Math.random() * 3}s`, 
      '--delay': delay, 
      left: `${left}%`, 
      top: `${top}%`, 
      width: size, 
      height: size 
    }} 
  />
)

export default function App() {
  const [original, setOriginal] = useState(null)
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [dragOver, setDragOver] = useState(false)
  const [sliderPos, setSliderPos] = useState(50)
  const [isDraggingSlider, setIsDraggingSlider] = useState(false)
  const [stars, setStars] = useState([])
  const fileInputRef = useRef(null)
  const compareRef = useRef(null)

  useEffect(() => {
    // Generate random stars for the background
    const newStars = Array.from({ length: 40 }).map((_, i) => ({
      id: i,
      delay: `${Math.random() * 5}s`,
      left: Math.random() * 100,
      top: Math.random() * 100,
      size: `${Math.random() * 2 + 1}px`
    }))
    setStars(newStars)
  }, [])

  const processFile = useCallback(async (file) => {
    if (!file || !file.type.startsWith('image/')) {
      setError('Please upload a valid image file.')
      return
    }
    setError(null)
    setResult(null)
    setSliderPos(50)
    const reader = new FileReader()
    reader.onload = (e) => setOriginal(e.target.result)
    reader.readAsDataURL(file)

    setLoading(true)
    try {
      const formData = new FormData()
      formData.append('image_file', file)
      const res = await fetch('/api/remove-bg', { method: 'POST', body: formData })
      if (!res.ok) {
        const text = await res.text()
        // Don't expose raw HTML error pages to the user
        const isHtml = text.trim().startsWith('<') || res.headers.get('content-type')?.includes('text/html')
        if (res.status === 402) throw new Error('API quota exceeded. Please try again later.')
        if (res.status === 413) throw new Error('Image too large. Please use an image under 12MB.')
        if (isHtml || res.status >= 500) throw new Error('Service temporarily unavailable. Please try again.')
        throw new Error(text || `Unexpected error (${res.status})`)
      }
      const blob = await res.blob()
      setResult(URL.createObjectURL(blob))
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }, [])

  const onDrop = useCallback((e) => {
    e.preventDefault()
    setDragOver(false)
    const file = e.dataTransfer.files[0]
    if (file) processFile(file)
  }, [processFile])

  const onFileChange = (e) => {
    const file = e.target.files[0]
    if (file) processFile(file)
  }

  const handleSliderMove = useCallback((e) => {
    if (!isDraggingSlider || !compareRef.current) return
    const rect = compareRef.current.getBoundingClientRect()
    const clientX = e.touches ? e.touches[0].clientX : e.clientX
    const pos = Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100))
    setSliderPos(pos)
  }, [isDraggingSlider])

  const download = () => {
    const a = document.createElement('a')
    a.href = result
    a.download = 'removed-bg-magic.png'
    a.click()
  }

  const reset = () => {
    setOriginal(null)
    setResult(null)
    setError(null)
    setLoading(false)
  }

  return (
    <div
      className="min-h-screen relative overflow-hidden flex flex-col items-center justify-center py-12 px-4"
      onMouseMove={handleSliderMove}
      onMouseUp={() => setIsDraggingSlider(false)}
      onTouchMove={handleSliderMove}
      onTouchEnd={() => setIsDraggingSlider(false)}
    >
      {/* Dreamy Backgrounds */}
      <div className="aurora-bg" />
      <div className="stars">
        {stars.map(s => <Star key={s.id} {...s} />)}
      </div>

      <div className="relative z-10 w-full max-w-4xl mx-auto flex flex-col items-center">
        {/* Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full dream-badge text-xs font-semibold mb-6 tracking-widest backdrop-blur">
            ✨ AI MAGIC VISION
          </div>
          <h1 className="text-5xl md:text-7xl font-black tracking-tight mb-4 drop-shadow-2xl">
            <span className="text-white">Remove</span>{' '}
            <span className="dream-title">Background</span>
          </h1>
          <p className="text-[#a78bfa] text-lg max-w-md mx-auto font-medium drop-shadow-md">
            Transform your images into transparent magic in seconds. No spells required.
          </p>
        </div>

        {/* Main Content Area */}
        <div className="w-full dream-card rounded-3xl p-6 md:p-10 relative">
          
          {/* Upload Zone */}
          {!original && (
            <div
              onClick={() => fileInputRef.current?.click()}
              onDrop={onDrop}
              onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
              onDragLeave={() => setDragOver(false)}
              className={`upload-zone rounded-2xl p-16 text-center cursor-pointer ${
                dragOver ? 'drag-active' : ''
              }`}
            >
              <div className="flex flex-col items-center gap-6 float-anim relative z-10">
                <div className="relative w-24 h-24">
                  <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-[#c084fc] to-[#f472b6] opacity-30 blur-xl" />
                  <div className="relative w-full h-full rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center shadow-2xl backdrop-blur-md">
                    <svg className="w-10 h-10 text-[#f9a8d4]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 16.5V9.75m0 0l3 3m-3-3l-3 3M6.75 19.5a4.5 4.5 0 01-1.41-8.775 5.25 5.25 0 0110.233-2.33 3 3 0 013.758 3.848A3.752 3.752 0 0118 19.5H6.75z" />
                    </svg>
                  </div>
                </div>
                <div>
                  <p className="text-white font-bold text-xl drop-shadow-md">Drop image to enchant</p>
                  <p className="text-[#d8b4fe] text-sm mt-2">or click to summon files</p>
                </div>
              </div>
              <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={onFileChange} />
            </div>
          )}

          {/* Loading State */}
          {loading && (
            <div className="py-24 text-center">
              <div className="relative w-32 h-32 mx-auto mb-8">
                <div className="absolute inset-0 rounded-full bg-[#f472b6] blur-2xl opacity-20" />
                <div className="absolute inset-4 rounded-full border border-[#c084fc]/30" />
                <div className="orbit-dot bg-[#e879f9] shadow-[0_0_15px_#e879f9]" style={{'--dur': '1.5s', '--delay': '0s'}} />
                <div className="orbit-dot bg-[#67e8f9] shadow-[0_0_15px_#67e8f9]" style={{'--dur': '2s', '--delay': '-1s'}} />
                <div className="orbit-dot bg-[#818cf8] shadow-[0_0_15px_#818cf8]" style={{'--dur': '1.2s', '--delay': '-0.5s'}} />
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-2xl animate-pulse">✨</span>
                </div>
              </div>
              <p className="text-white font-bold text-xl">Weaving magic...</p>
              <p className="text-[#c084fc] text-sm mt-2">Separating subject from background</p>
            </div>
          )}

          {/* Error */}
          {error && (
            <div className="p-4 rounded-xl border border-red-400/30 bg-red-500/10 text-red-300 text-sm flex items-center justify-center gap-3 backdrop-blur">
              ⚠️ {error}
            </div>
          )}

          {/* Result: Before/After Comparison */}
          {original && result && (
            <div className="space-y-8">
              <div
                ref={compareRef}
                className="relative rounded-2xl overflow-hidden cursor-col-resize select-none border border-white/10 shadow-2xl"
                style={{height: '500px'}}
                onMouseDown={() => setIsDraggingSlider(true)}
                onTouchStart={() => setIsDraggingSlider(true)}
              >
                {/* Original */}
                <div className="absolute inset-0">
                  <img src={original} alt="original" className="w-full h-full object-contain bg-[#0a0618]" draggable={false} />
                </div>
                {/* Result */}
                <div className="absolute inset-0 overflow-hidden" style={{clipPath: `inset(0 ${100-sliderPos}% 0 0)`}}>
                  <div className="absolute inset-0 checkerboard" />
                  <img src={result} alt="result" className="absolute inset-0 w-full h-full object-contain" draggable={false} />
                </div>
                {/* Slider */}
                <div className="absolute inset-y-0" style={{left: `${sliderPos}%`}}>
                  <div className="absolute inset-y-0 w-1 slider-line -translate-x-1/2" />
                  <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-12 h-12 rounded-full bg-[#1e1030] border-2 border-[#f472b6] flex items-center justify-center shadow-[0_0_20px_rgba(244,114,182,0.6)]">
                    <svg className="w-5 h-5 text-[#f9a8d4]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M8 9l-3 3 3 3M16 9l3 3-3 3" />
                    </svg>
                  </div>
                </div>
                {/* Labels */}
                <div className="absolute top-4 left-4 px-3 py-1.5 rounded-lg bg-black/50 border border-white/10 text-xs font-bold tracking-wider text-gray-300 backdrop-blur">MORTAL</div>
                <div className="absolute top-4 right-4 px-3 py-1.5 rounded-lg bg-white/10 border border-[#f9a8d4]/30 text-xs font-bold tracking-wider text-[#f9a8d4] backdrop-blur">MAGIC</div>
              </div>

              {/* Actions */}
              <div className="flex flex-col sm:flex-row gap-4">
                <button
                  onClick={download}
                  className="flex-1 magic-btn py-4 rounded-xl text-[15px] flex items-center justify-center gap-2 shadow-xl"
                >
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                  </svg>
                  Download Magic PNG
                </button>
                <button
                  onClick={reset}
                  className="px-8 py-4 rounded-xl border border-white/10 hover:border-[#c084fc]/50 hover:bg-[#c084fc]/10 text-[#d8b4fe] hover:text-white text-[15px] font-semibold transition-all backdrop-blur"
                >
                  New Spell
                </button>
              </div>
            </div>
          )}

          {/* Original uploaded but still loading/failed */}
          {original && !result && !loading && (
            <div className="space-y-6 text-center">
              <div className="rounded-2xl overflow-hidden border border-white/10" style={{height:'400px'}}>
                <img src={original} alt="original" className="w-full h-full object-contain bg-black/40" />
              </div>
              <button onClick={reset} className="px-6 py-2 rounded-lg text-[#c084fc] hover:text-white transition-colors">
                Cancel
              </button>
            </div>
          )}
        </div>
        
        <footer className="mt-8 text-sm text-[#a855f7]/60">
          Powered by remove.bg & Cloudflare
        </footer>
      </div>
    </div>
  )
}
