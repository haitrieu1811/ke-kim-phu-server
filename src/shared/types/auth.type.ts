export type SignAccessTokenPayloadType = {
  userId: number
}

export type SignRefreshTokenPayloadType = SignAccessTokenPayloadType

export type DecodedAccessTokenPayloadType = SignAccessTokenPayloadType & {
  iat: number
  exp: number
}

export type DecodedRefreshTokenPayloadType = SignRefreshTokenPayloadType & {
  iat: number
  exp: number
}
