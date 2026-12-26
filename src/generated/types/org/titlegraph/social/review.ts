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
const id = 'org.titlegraph.social.review'

export interface Main {
  $type: 'org.titlegraph.social.review'
  /** AT-URI of the movie, series, season, or episode being reviewed. */
  subject: string
  /** Optional 1 to 10 rating (maps to 5 stars with half-stars). */
  rating?: number
  /** Optional review title or linked blog article headline. */
  headline?: string
  /** Written review body, or an excerpt/summary when linking a long-form blog document. */
  text?: string
  /** Optional AT-URI of the full long-form blog record (e.g. site.standard.document, pub.leaflet.document, app.greengale.document, or com.whtwnd.blog.entry). */
  documentRef?: string
  /** Optional CID pinning a specific revision of documentRef. */
  documentCid?: string
  /** Canonical web URL where the full long-form article is hosted. */
  externalUrl?: string
  /** Display name of the publication or AT blogging platform (e.g. 'Leaflet', 'Standard.site'). */
  publicationName?: string
  /** Optional resolved cover or OpenGraph image URL for the linked article. */
  coverImageUrl?: string
  /** Optional AT-URI of an associated Bluesky discussion post (e.g. from site.standard.document#bskyPostRef). */
  bskyPostUri?: string
  /** Flag allowing the UI to shield plot spoilers. */
  containsSpoilers?: boolean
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
