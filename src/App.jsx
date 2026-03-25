import { useState, useCallback, useRef } from 'react'

const MAX_FILE_SIZE = 10 * 1024 * 1024 // 10MB

export default function App() {
  const [original, setOriginal] = useState(null)   // data URL for preview
  const [result, setResult] = useState(null)        // blob URL for result
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [sliderPos, setSliderPos] = useState(50)
  const [dragging, setDragging] = useState(false)
  const fileInputRef = useRef()
  const sliderRef = useRef()

  const reset = () => {
    if (result) URL.revokeObjectURL(result)
    setOriginal(null)
    setResult(null)
    setError(null)
    setLoading(false)
    setSliderPos(50)
  }

  const processFile = useCallback(async (file) => {
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setError('Please upload an image file (JPG, PNG, WebP, etc.)')
      return
    }
    if (file.size > MAX_FILE_SIZE) {
      setError('File too large. Max size is 10MB.')
      return
    }

    // Show original preview
    const reader = new FileReader()
    reader.onload = (e) => setOriginal(e.target.result)
    reader.readAsDataURL(file)

    setError(null)
    setResult(null)
    setLoading(true)

    try {
      const formData = new FormData()
      formData.append('image_file', file)

      const res = await fetch('/api/remove-bg', {
        method: 'POST',
        body: formData,
      })

      if (!res.ok) {
        const text = await res.text()
        throw new Error(text || `Server error: ${res.status}`)
      }

      const blob = await res.blob()
      setResult(URL.createObjectURL(blob))
    } catch (err) {
      setError(err.message || 'Failed to remove background. Please try again.')
    } finally {
      setLoading(false)
    }
  }, [])

  // Drag & Drop
  const onDrop = useCallback((e) => {
    e.preventDefault()
    setDragging(false)
    const file = e.dataTransfer.files[0]
    processFile(file)
  }, [processFile])

  const onDragOver = (e) => { e.preventDefault(); setDragging(true) }
  const onDragLeave = () => setDragging(false)

  // Clipboard paste
  const onPaste = useCallback((e) => {
    const item = [...e.clipboardData.items].find(i => i.type.startsWith('image/'))
    if (item) processFile(item.getAsFile())
  }, [processFile])

  // Comparison slider
  const onSliderMouseDown = (e) => {
    e.preventDefault()
    const move = (e) => {
      const rect = sliderRef.current?.getBoundingClientRect()
      if (!rect) return
      const x = (e.clientX ?? e.touches?.[0]?.clientX) - rect.left
      setSliderPos(Math.max(0, Math.min(100, (x / rect.width) * 100)))
    }
    const up = () => {
      window.removeEventListener('mousemove', move)
      window.removeEventListener('mouseup', up)
      window.removeEventListener('touchmove', move)
      window.removeEventListener('touchend', up)
    }
    window.addEventListener('mousemove', move)
    window.addEventListener('mouseup', up)
    window.addEventListener('touchmove', move)
    window.addEventListener('touchend', up)
  }

  const handleDownload = () => {
    const a = document.createElement('a')
    a.href = result
    a.download = 'background-removed.png'
    a.click()
  }

  return (
    <div className="min-h-screen flex flex-col" onPaste={onPaste}>
      {/* Header */}
      <header className="border-b border-gray-800 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-2xl">✂️</span>
          <span className="font-bold text-lg tracking-tight">BG Remover</span>
        </div>
        <span className="text-sm text-gray-500">100% free · no sign-up</span>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center px-4 py-12 gap-8">
        {/* Hero */}
        {!original && (
          <div className="text-center space-y-3">
            <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight">
              Remove Image Background
            </h1>
            <p className="text-gray-400 text-lg max-w-md mx-auto">
              Upload a photo and get a transparent PNG in seconds.
              No sign-up required.
            </p>
          </div>
        )}

        {/* Upload Area */}
        {!original && (
          <div
            className={`w-full max-w-xl border-2 border-dashed rounded-2xl p-12 text-center cursor-pointer transition-colors
              ${dragging ? 'border-violet-500 bg-violet-500/10' : 'border-gray-700 hover:border-gray-500'}`}
            onClick={() => fileInputRef.current?.click()}
            onDrop={onDrop}
            onDragOver={onDragOver}
            onDragLeave={onDragLeave}
          >
            <div className="text-5xl mb-4">🖼️</div>
            <p className="text-gray-300 font-medium">
              Drag & drop an image here
            </p>
            <p className="text-gray-500 text-sm mt-2">
              or click to browse · or Ctrl+V to paste
            </p>
            <p className="text-gray-600 text-xs mt-3">
              JPG, PNG, WebP · max 10MB
            </p>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => processFile(e.target.files[0])}
            />
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="bg-red-900/40 border border-red-700 text-red-300 rounded-xl px-5 py-3 text-sm max-w-md text-center">
            ⚠️ {error}
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="flex flex-col items-center gap-4">
            <div className="w-16 h-16 border-4 border-violet-500 border-t-transparent rounded-full animate-spin" />
            <p className="text-gray-400">Removing background...</p>
          </div>
        )}

        {/* Result: Before/After Comparison */}
        {original && result && (
          <div className="w-full max-w-3xl space-y-5">
            <div
              ref={sliderRef}
              className="relative w-full rounded-2xl overflow-hidden select-none cursor-col-resize"
              style={{ aspectRatio: 'auto' }}
            >
              {/* After (result) - full width, checkerboard bg */}
              <div className="checkerboard w-full">
                <img src={result} alt="Result" className="w-full h-auto block" draggable={false} />
              </div>
              {/* Before (original) - clipped by slider */}
              <div
                className="absolute inset-0 overflow-hidden"
                style={{ width: `${sliderPos}%` }}
              >
                <img src={original} alt="Original" className="absolute top-0 left-0 w-full h-full object-cover" draggable={false} style={{ width: `${100 / (sliderPos / 100)}%`, maxWidth: 'none' }} />
              </div>
              {/* Slider handle */}
              <div
                className="absolute top-0 bottom-0 w-1 bg-white cursor-col-resize flex items-center justify-center"
                style={{ left: `${sliderPos}%`, transform: 'translateX(-50%)' }}
                onMouseDown={onSliderMouseDown}
                onTouchStart={onSliderMouseDown}
              >
                <div className="w-8 h-8 rounded-full bg-white shadow-lg flex items-center justify-center text-gray-800 text-xs font-bold select-none">
                  ⇔
                </div>
              </div>
              {/* Labels */}
              <span className="absolute top-3 left-3 bg-black/60 text-white text-xs px-2 py-1 rounded">Before</span>
              <span className="absolute top-3 right-3 bg-black/60 text-white text-xs px-2 py-1 rounded">After</span>
            </div>

            {/* Actions */}
            <div className="flex gap-3 justify-center">
              <button
                onClick={handleDownload}
                className="bg-violet-600 hover:bg-violet-500 text-white font-semibold px-8 py-3 rounded-xl transition-colors flex items-center gap-2"
              >
                ⬇️ Download PNG
              </button>
              <button
                onClick={reset}
                className="bg-gray-800 hover:bg-gray-700 text-white font-semibold px-6 py-3 rounded-xl transition-colors"
              >
                Try Another
              </button>
            </div>
          </div>
        )}

        {/* Original uploaded but still loading or errored - show thumbnail */}
        {original && !result && !loading && (
          <div className="space-y-4 text-center">
            <img src={original} alt="Uploaded" className="max-h-64 rounded-xl mx-auto" />
            <button onClick={reset} className="text-gray-500 hover:text-white text-sm transition-colors">
              ← Try a different image
            </button>
          </div>
        )}
      </main>

      <footer className="text-center text-gray-700 text-xs py-4">
        Powered by remove.bg API
      </footer>
    </div>
  )
}
