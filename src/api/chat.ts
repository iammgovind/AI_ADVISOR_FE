import api from './client'

export interface ReasoningStep {
  step: number
  thought: string
  tool: string | null
  args?: Record<string, unknown>
}

export interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
  timestamp?: string
  reasoning_trace?: ReasoningStep[]
  tools_used?: string[]
}

export interface AgentReply {
  reply: string
  reasoning_trace?: ReasoningStep[]
  tools_used?: string[]
}

export const sendAgentMessage = (message: string) =>
  api.post<AgentReply>('/chat/agent', { message }).then((r) => r.data)

export const getChatHistory = () =>
  api.get<ChatMessage[]>('/chat/history').then((r) => r.data)

export const clearChatHistory = () =>
  api.delete('/chat/history')
