export interface Session {
  id: string
  topic: string
  created_at: string
  updated_at: string
}

export interface Message {
  id: string
  session_id: string
  role: 'user' | 'assistant'
  content: string
  created_at: string
}

export interface ChatRequest {
  session_id: string
  message: string
}

export interface ArticleRequest {
  session_id: string
}
