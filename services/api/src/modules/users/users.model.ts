import {
  CUBING_METHODS,
  FACE_COLORS,
  FRIEND_REQUEST_POLICIES,
  STATS_VISIBILITIES,
  STYLE_COLORS,
  STYLE_EFFECTS,
  STYLE_EMBLEMS,
  STYLE_FINISHES,
  STYLE_FRAMES,
  STYLE_NAMES,
  STYLE_PLASTICS,
  STYLE_PLATES
} from '@nexustimer/contracts'
import { Schema, model } from 'mongoose'

const userSchema = new Schema(
  {
    name: { type: String, required: true },
    username: { type: String, required: true },
    usernameChangedAt: { type: Number },
    email: { type: String, required: true, trim: true, lowercase: true },
    emailVerified: { type: Boolean },
    image: { type: String, required: true },
    bio: { type: String },
    pronoun: { type: String },
    country: { type: String },
    goal: { type: String },
    method: { type: String, enum: CUBING_METHODS },
    mainColors: { type: [{ type: String, enum: FACE_COLORS }], default: undefined },
    links: { type: [String], default: undefined },
    wcaId: { type: String },
    wcaVerifiedAt: { type: Number },
    plus: {
      type: {
        since: { type: Number, required: true }
      },
      _id: false
    },
    profileStyle: {
      type: {
        plastic: { type: String, enum: STYLE_PLASTICS, required: true },
        color: { type: String, enum: STYLE_COLORS, required: true },
        plate: { type: String, enum: STYLE_PLATES, required: true },
        frame: { type: String, enum: STYLE_FRAMES, required: true },
        name: { type: String, enum: STYLE_NAMES, required: true },
        emblem: { type: String, enum: STYLE_EMBLEMS, required: true },
        finish: { type: String, enum: STYLE_FINISHES, required: true },
        effect: { type: String, enum: STYLE_EFFECTS, default: 'shine' }
      },
      _id: false
    },
    backup: {
      type: {
        url: { type: String },
        updatedAt: { type: Number }
      }
    },
    providers: [
      {
        provider: { type: String },
        providerId: { type: String },
        _id: false
      }
    ],
    privacy: {
      type: {
        friendRequests: { type: String, enum: FRIEND_REQUEST_POLICIES },
        statsVisibility: { type: String, enum: STATS_VISIBILITIES },
        friendRequestEmails: { type: Boolean },
        readReceipts: { type: Boolean },
        typingIndicator: { type: Boolean }
      },
      _id: false
    }
  },
  { timestamps: true }
)

userSchema.index({ email: 1 }, { unique: true })
userSchema.index({ 'providers.provider': 1, 'providers.providerId': 1 }, { unique: true, sparse: true })
userSchema.index({ 'backup.updatedAt': -1, createdAt: -1 })
userSchema.index({ country: 1, 'backup.updatedAt': -1, createdAt: -1 })
userSchema.index({ name: 1 })
userSchema.index({ username: 1 }, { unique: true, partialFilterExpression: { username: { $type: 'string' } } })
userSchema.index({ wcaId: 1 }, { unique: true, sparse: true })

export const UserModel = model('User', userSchema)
