/**
 * GENERATED CODE - DO NOT MODIFY
 */
import { type ValidationResult, BlobRef } from '@atproto/lexicon'
import { CID } from 'multiformats/cid'
import { validate as _validate } from '../../../../lexicons'
import {
  type $Typed,
  is$typed as _is$typed,
  type OmitKey,
} from '../../../../util'

const is$typed = _is$typed,
  validate = _validate
const id = 'org.titlegraph.social.collection'

export interface Main {
  $type: 'org.titlegraph.social.collection'
  /** Display name (e.g., 'Watchlist', '2026 Sundance Official Selection', 'AFM 2026 Slate'). */
  title: string
  description?: string
  /** Determines how the collection is presented and whether items generate festival laurels. */
  purpose: 'watchlist' | 'list' | 'festival_lineup' | 'sales_slate'
  /** Optional edition year for annual festival lineups or year-end lists. */
  year?: number
  /** Whether items should display 1, 2, 3... rank numbers. */
  isRanked?: boolean
  createdAt: string
  updatedAt?: string
  [k: string]: unknown
}

const hashMain = 'main'

export function isMain<V>(v: V) {
  return is$typed(v, id, hashMain)
}

export function validateMain<V>(v: V) {
  return validate<Main & V>(v, id, hashMain, true)
}

export {
  type Main as Record,
  isMain as isRecord,
  validateMain as validateRecord,
}
