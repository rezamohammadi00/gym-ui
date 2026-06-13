import type { ISubscription } from './subscription'
import type { IUser } from './user'

export type ICheckOut = {
  _id: string
  userId: IUser
  subscriptionId: ISubscription
  tenantId: string
  state: string
  createdAt: string
  updatedAt: string
}
