import path from 'path'

export const UPLOAD_DIR = path.resolve('uploads')
export const MAX_IMAGE_SIZE = 10 * 1024 * 1024 // 10MB
export const MAX_IMAGE_COUNT = 10
export const ALLOWED_IMAGE_MIME_REGEX = /^image\/(jpeg|jpg|png|webp|gif|svg\+xml)$/
