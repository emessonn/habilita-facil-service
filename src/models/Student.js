import mongoose from 'mongoose'

const studentSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true,
  },
  licenseType: {
    type: String,
    enum: ['A', 'B', 'C', 'D', 'E'],
    required: true,
  },
  preferredLocation: {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point',
    },
    coordinates: {
      type: [Number],
      required: true,
    },
  },
  city: {
    type: String,
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
})

studentSchema.index({ preferredLocation: '2dsphere' })

export default mongoose.model('Student', studentSchema)
