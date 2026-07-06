import { api } from '../axios'

export const avatarUpload = async (file: any) => {
  const formData = new FormData()
  formData.append('avatar', file)

  return await api.post('/users/avatar', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  })
}
