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
import type * as OrgTitlegraphCatalogCore from '../catalog/core.js'

const is$typed = _is$typed,
  validate = _validate
const id = 'org.titlegraph.actor.profile'

export interface ExternalLink {
  $type?: 'org.titlegraph.actor.profile#externalLink'
  label: string
  url: string
}

const hashExternalLink = 'externalLink'

export function isExternalLink<V>(v: V) {
  return is$typed(v, id, hashExternalLink)
}

export function validateExternalLink<V>(v: V) {
  return validate<ExternalLink & V>(v, id, hashExternalLink)
}

/** Configuration hook for accepting film, script, or representation submissions (Phase C). */
export interface SubmissionConfig {
  $type?: 'org.titlegraph.actor.profile#submissionConfig'
  acceptingSubmissions?: boolean
  guidelines?: string
  externalSubmissionUrl?: string
}

const hashSubmissionConfig = 'submissionConfig'

export function isSubmissionConfig<V>(v: V) {
  return is$typed(v, id, hashSubmissionConfig)
}

export function validateSubmissionConfig<V>(v: V) {
  return validate<SubmissionConfig & V>(v, id, hashSubmissionConfig)
}

export interface Main {
  $type: 'org.titlegraph.actor.profile'
  actorType?:
    | 'individual'
    | 'agency'
    | 'sales_agent'
    | 'festival'
    | 'production_company'
    | 'distributor'
  creditedName?: string
  /** e.g., 'Lead Actor • SAG-AFTRA' or 'International Film Sales & Packaging'. */
  headline?: string
  bio?: string
  /** Primary base or local-hire markets (e.g., 'Los Angeles • London'). */
  location?: string
  /** Opt-in casting age range (e.g., '25-35') */
  playingAgeRange?: string
  unionAffiliations?: string[]
  /** Demo reel, sizzle reel, or festival trailer URL. */
  reelUrl?: string
  externalLinks?: ExternalLink[]
  submissionConfig?: SubmissionConfig
  proprietaryIds?: OrgTitlegraphCatalogCore.ProprietaryId[]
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
