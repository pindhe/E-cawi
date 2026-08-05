import api from '@/lib/api'
import type { AuthTokens, LoginCredentials, RegisterData, User } from '@/types'

interface AuthResponse {
  user: User
  tokens: AuthTokens
}

export async function login(credentials: LoginCredentials): Promise<AuthResponse> {
  const { data } = await api.post<AuthResponse>('/auth/login/', credentials)
  return data
}

export async function googleLogin(payload: {
  google_id: string
  email: string
  first_name?: string
  last_name?: string
}): Promise<AuthResponse> {
  const { data } = await api.post<AuthResponse>('/auth/google/', payload)
  return data
}

export async function register(data: RegisterData): Promise<AuthResponse> {
  const { data: response } = await api.post<AuthResponse>('/auth/register/', data)
  return response
}

export async function logout(): Promise<void> {
  await api.post('/auth/logout/')
}

export async function getMe(): Promise<User> {
  const { data } = await api.get<User>('/auth/me/')
  return data
}

export async function updateProfile(userData: Partial<User>): Promise<User> {
  const { data } = await api.patch<User>('/auth/me/', userData)
  return data
}

export async function forgotPassword(email: string): Promise<void> {
  await api.post('/auth/forgot-password/', { email })
}

export async function resetPassword(token: string, password: string, password_confirm: string): Promise<void> {
  await api.post('/auth/reset-password/', { token, password, password_confirm })
}

export async function changePassword(old_password: string, new_password: string): Promise<void> {
  await api.post('/auth/change-password/', { old_password, new_password })
}
