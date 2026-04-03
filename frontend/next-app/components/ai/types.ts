
export type Role = "user" | "assistant"

export type BmiResult = {
  bmi: number
  category: string
  insight: string
  weight_kg: number
  height_cm: number
}

export type WeatherResult = {
  location: string
  condition: string
  temp: number
  feels_like: number
  humidity: number
  wind: number
  uv: number
  visibility: number
}

export type EmailResult = {
  recipient: string
  subject: string
  body: string
}

export type MathResult = {
  expression: string
  result: number
}

export type WebSearchResultItem = {
  title: string
  url: string
  snippet?: string
  source?: string
  published_at?: string
}

export type WebSearchResult = {
  query: string
  results: WebSearchResultItem[]
}

export type Message = {
  id: string
  role: Role
  content: string
  timestamp: Date
  error?: boolean
  bmi_result?: BmiResult
  weather_result?: WeatherResult
  email_result?: EmailResult
  math_result?: MathResult
  web_search_result?: WebSearchResult
  mcp_result?: { tool_name: string; args: any; result: string }
  trace?: string[]
}
