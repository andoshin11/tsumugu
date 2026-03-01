export function useVoice() {
  const isSupported = ref(false)
  const isListening = ref(false)
  const transcript = ref('')
  const error = ref<string | null>(null)

  let recognition: SpeechRecognition | null = null

  onMounted(() => {
    if (typeof window !== 'undefined') {
      const SpeechRecognitionCtor = window.SpeechRecognition || window.webkitSpeechRecognition
      isSupported.value = !!SpeechRecognitionCtor

      if (SpeechRecognitionCtor) {
        recognition = new SpeechRecognitionCtor()
        recognition.continuous = true
        recognition.interimResults = true
        recognition.lang = 'ja-JP'

        recognition.onresult = (event: SpeechRecognitionEvent) => {
          let result = ''
          for (let i = 0; i < event.results.length; i++) {
            result += event.results[i][0].transcript
          }
          transcript.value = result
        }

        recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
          if (event.error === 'no-speech') return
          error.value = `音声認識エラー: ${event.error}`
          isListening.value = false
        }

        recognition.onend = () => {
          isListening.value = false
        }
      }
    }
  })

  function startListening() {
    if (!recognition) return
    transcript.value = ''
    error.value = null
    try {
      recognition.start()
      isListening.value = true
    } catch {
      // Already started
    }
  }

  function stopListening() {
    if (!recognition) return
    recognition.stop()
    isListening.value = false
  }

  return {
    isSupported,
    isListening,
    transcript,
    error,
    startListening,
    stopListening,
  }
}
