import { afterEach, describe, expect, it, vi } from 'vitest'
import type { UserProfile } from '~/types/api'
import {
  notifyVerifiedAndWaitForAck,
  resolvePostVerifyRoute,
  subscribeToVerifiedSignal,
} from '~/utils/authSync'

function mockProfile(status: 'not_started' | 'in_progress' | 'completed'): UserProfile {
  return {
    id: '00000000-0000-0000-0000-000000000001',
    username: null,
    full_name: 'Ayesha Siddiqui',
    email: 'founder@example.com',
    phone_e164: null,
    country_code: 'PK',
    avatar_url: null,
    date_of_birth: null,
    gender: null,
    address: null,
    province: null,
    city: null,
    bio: null,
    education_level: null,
    field_of_study: null,
    occupation_status: null,
    prior_business: null,
    other_skills: null,
    experience_level: null,
    experience_years: null,
    portfolio_url: null,
    linkedin_url: null,
    github_url: null,
    availability: null,
    business_category: null,
    business_model: null,
    target_audience: [],
    primary_goal: null,
    expected_business_timeline: null,
    available_budget_pkr: null,
    available_resources: [],
    team_members: null,
    resource_info: [],
    skills: [],
    onboarding: { status, step: 1, completed_at: null },
    profile_completion: 10,
  }
}

describe('authSync helpers', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    localStorage.clear()
  })

  it('routes completed founders to dashboard and incomplete founders to onboarding', async () => {
    await expect(
      resolvePostVerifyRoute(async () => mockProfile('completed')),
    ).resolves.toBe('/dashboard')

    await expect(
      resolvePostVerifyRoute(async () => mockProfile('not_started')),
    ).resolves.toBe('/onboarding/profile')

    await expect(resolvePostVerifyRoute(async () => null)).resolves.toBe(
      '/onboarding/profile',
    )
  })

  it('acknowledges when an open verify-email tab receives verification signal', async () => {
    const onVerified = vi.fn()
    const unsubscribe = subscribeToVerifiedSignal(onVerified)

    const handled = await notifyVerifiedAndWaitForAck('/onboarding/profile', 300)
    unsubscribe()

    expect(handled).toBe(true)
    expect(onVerified).toHaveBeenCalledWith('/onboarding/profile')
  })

  it('resolves false after timeout when no verification tab is listening', async () => {
    const handled = await notifyVerifiedAndWaitForAck('/onboarding/profile', 50)
    expect(handled).toBe(false)
  })
})
