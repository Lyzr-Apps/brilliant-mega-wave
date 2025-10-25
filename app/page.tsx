'use client'

import { useState, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Alert, AlertDescription } from '@/components/ui/alert'
import parseLLMJson from '@/utils/jsonParser'
import { Copy, Download, Loader2, AlertCircle } from 'lucide-react'

const POEM_STYLES = ['Haiku', 'Sonnet', 'Free Verse', 'Acrostic', 'Limerick', 'Ballad', 'Villanelle']
const MOODS = ['Happy', 'Melancholic', 'Inspirational', 'Dark', 'Peaceful', 'Romantic', 'Dramatic']

interface PoemResponse {
  result?: {
    poem: string
    style: string
    title: string
    line_count: number
    metadata?: {
      style_matched: boolean
      mood_captured: string
      generation_time: string
      notes: string
    }
  }
  confidence?: number
  metadata?: {
    processing_time: string
    style_validation: string
    quality_check: string
  }
}

export default function HomePage() {
  const [prompt, setPrompt] = useState('')
  const [topic, setTopic] = useState('')
  const [mood, setMood] = useState('')
  const [style, setStyle] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [poem, setPoem] = useState<PoemResponse['result'] | null>(null)
  const [metadata, setMetadata] = useState<PoemResponse['metadata'] | null>(null)

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setPoem(null)

    if (!prompt.trim()) {
      setError('Please enter a prompt')
      return
    }

    if (!style) {
      setError('Please select a poem style')
      return
    }

    setLoading(true)

    try {
      const message = `Generate a ${style} poem with the following details:
Prompt: ${prompt}
${topic ? `Topic: ${topic}` : ''}
${mood ? `Mood: ${mood}` : ''}

Please create an original, well-crafted poem that matches the style and requirements above.`

      const response = await fetch('/api/agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message,
          agent_id: '68fc96f4be2defc486f453c8',
          user_id: `user-${Date.now()}`,
          session_id: `session-${Date.now()}`,
        }),
      })

      const data = await response.json()

      if (!data.success) {
        throw new Error(data.error || 'Failed to generate poem')
      }

      // Parse the response using parseLLMJson
      const parsedResponse = parseLLMJson(data.response, {})

      // Handle both direct response and nested result structure
      const poemData = parsedResponse.result || parsedResponse

      if (poemData.poem) {
        setPoem(poemData)
        if (parsedResponse.metadata) {
          setMetadata(parsedResponse.metadata)
        }
      } else {
        throw new Error('Invalid response format from agent')
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'An error occurred'
      setError(message)
    } finally {
      setLoading(false)
    }
  }

  const handleCopy = () => {
    if (poem?.poem) {
      navigator.clipboard.writeText(poem.poem)
    }
  }

  const handleDownload = () => {
    if (poem?.poem) {
      const element = document.createElement('a')
      const file = new Blob([poem.poem], { type: 'text/plain' })
      element.href = URL.createObjectURL(file)
      element.download = `${poem.title || 'poem'}.txt`
      document.body.appendChild(element)
      element.click()
      document.body.removeChild(element)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-slate-900 mb-2">Poem Generator</h1>
          <p className="text-slate-600">Create beautiful poetry with AI</p>
        </div>

        {/* Error Banner */}
        {error && (
          <Alert className="mb-6 border-red-200 bg-red-50">
            <AlertCircle className="h-4 w-4 text-red-600" />
            <AlertDescription className="text-red-800">{error}</AlertDescription>
          </Alert>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Input Form */}
          <div className="lg:col-span-1">
            <Card className="sticky top-8">
              <CardHeader>
                <CardTitle className="text-lg">Create Poem</CardTitle>
                <CardDescription>Fill in your poem details</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleGenerate} className="space-y-4">
                  {/* Prompt Input */}
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-slate-900">
                      Prompt *
                    </label>
                    <Textarea
                      placeholder="Describe what your poem should be about..."
                      value={prompt}
                      onChange={(e) => setPrompt(e.target.value)}
                      className="resize-none"
                      rows={3}
                    />
                  </div>

                  {/* Topic Input */}
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-slate-900">
                      Topic (optional)
                    </label>
                    <Input
                      placeholder="e.g., Nature, Love, Time..."
                      value={topic}
                      onChange={(e) => setTopic(e.target.value)}
                    />
                  </div>

                  {/* Style Select */}
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-slate-900">
                      Style *
                    </label>
                    <Select value={style} onValueChange={setStyle}>
                      <SelectTrigger>
                        <SelectValue placeholder="Choose a style" />
                      </SelectTrigger>
                      <SelectContent>
                        {POEM_STYLES.map((s) => (
                          <SelectItem key={s} value={s}>
                            {s}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Mood Select */}
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-slate-900">
                      Mood (optional)
                    </label>
                    <Select value={mood} onValueChange={setMood}>
                      <SelectTrigger>
                        <SelectValue placeholder="Choose a mood" />
                      </SelectTrigger>
                      <SelectContent>
                        {MOODS.map((m) => (
                          <SelectItem key={m} value={m}>
                            {m}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Generate Button */}
                  <Button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-slate-900 hover:bg-slate-800 text-white"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Generating...
                      </>
                    ) : (
                      'Generate Poem'
                    )}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>

          {/* Poem Display */}
          <div className="lg:col-span-2">
            {poem && (
              <Card className="h-full">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle>{poem.title}</CardTitle>
                      <CardDescription className="mt-2">
                        {poem.style}
                        {poem.metadata?.mood_captured && ` • ${poem.metadata.mood_captured}`}
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Poem Text */}
                  <div className="bg-slate-50 rounded-lg p-6 font-serif text-slate-900 whitespace-pre-wrap leading-relaxed">
                    {poem.poem}
                  </div>

                  {/* Metadata */}
                  {poem.metadata && (
                    <div className="grid grid-cols-2 gap-4 text-sm text-slate-600 border-t pt-4">
                      <div>
                        <span className="font-medium">Lines:</span> {poem.line_count}
                      </div>
                      {poem.metadata.generation_time && (
                        <div>
                          <span className="font-medium">Generated in:</span>{' '}
                          {poem.metadata.generation_time}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Actions */}
                  <div className="flex gap-2">
                    <Button
                      onClick={handleCopy}
                      variant="outline"
                      className="flex-1 flex items-center justify-center gap-2"
                    >
                      <Copy className="h-4 w-4" />
                      Copy
                    </Button>
                    <Button
                      onClick={handleDownload}
                      variant="outline"
                      className="flex-1 flex items-center justify-center gap-2"
                    >
                      <Download className="h-4 w-4" />
                      Download
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            {!poem && !loading && (
              <Card className="h-full flex items-center justify-center min-h-96">
                <div className="text-center text-slate-500 p-6">
                  <p className="text-lg">Generate a poem to see it here</p>
                </div>
              </Card>
            )}

            {loading && (
              <Card className="h-full flex items-center justify-center min-h-96">
                <div className="text-center">
                  <Loader2 className="h-8 w-8 animate-spin text-slate-900 mx-auto mb-4" />
                  <p className="text-slate-600">Creating your poem...</p>
                </div>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
