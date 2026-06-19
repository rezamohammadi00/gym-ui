import type { ISubscriptionPlan } from './subscriptionPlan'
import type { IUser } from './user'

export type ISubscription = {
  _id: string
  tenantId: string
  userId: IUser
  subscriptionPlanId: ISubscriptionPlan
  endAt: string // ISO date string on frontend
  isActive: boolean
  description: string
  createdAt: string
  updatedAt: string
  isSpecial: boolean
}
