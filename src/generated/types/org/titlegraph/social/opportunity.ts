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
const id = 'org.titlegraph.social.opportunity'

export interface Main {
  $type: 'org.titlegraph.social.opportunity'
  /** AT-URI of the associated TitleGraph project record (org.titlegraph.catalog.movie, org.titlegraph.catalog.series, org.titlegraph.catalog.season, or org.titlegraph.catalog.episode). */
  assetRef: string
  projectTitle?: string
  category: 'cast' | 'crew'
  roleTitle: string
  department?: string
  description: string
  location?: string
  isRemote?: boolean
  unionStatus?: 'union' | 'non_union' | 'both'
  compensationType?: 'paid' | 'scale' | 'deferred' | 'copy_credit_meals'
  rateDetails?: string
  playingAgeRange?: string
  shootDates?: string
  status: 'open' | 'closed'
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
