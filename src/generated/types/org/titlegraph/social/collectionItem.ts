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
const id = 'org.titlegraph.social.collectionItem'

export interface Main {
  $type: 'org.titlegraph.social.collectionItem'
  /** AT-URI of the parent org.titlegraph.social.collection record. */
  collectionRef: string
  /** AT-URI of the movie, series, season, or episode. */
  assetRef: string
  /** Optional sort/rank order inside the collection. */
  position?: number
  /** Optional festival section or grouping (e.g., 'World Cinema Dramatic Competition', 'Midnight'). */
  sectionLabel?: string
  /** Optional festival prize or honor (e.g., 'Grand Jury Prize Winner', 'Audience Award'). */
  awardWon?: string
  /** Curator blurb, programmer note, or personal note. */
  notes?: string
  createdAt: string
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
