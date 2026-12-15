import { Buffer } from 'buffer'
export const randomUUID = () => crypto.randomUUID()
export const randomBytes = size => Buffer.from(crypto.getRandomValues(new Uint8Array(size)))
export const timingSafeEqual = (left, right) => left.length === right.length && left.every((value, index) => value === right[index])
