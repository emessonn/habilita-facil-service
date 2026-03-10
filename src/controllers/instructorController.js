import Instructor from '../models/Instructor.js'
import AvailableSlot from '../models/AvailableSlot.js'

export const getNearbyInstructors = async (req, res) => {
  try {
    const { longitude, latitude, maxDistance = 50000 } = req.query
    if (!longitude || !latitude) {
      return res
        .status(400)
        .json({ message: 'Latitude and longitude are required' })
    }

    const instructors = await Instructor.find({
      location: {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [parseFloat(longitude), parseFloat(latitude)],
          },
          $maxDistance: parseInt(maxDistance),
        },
      },
      isActive: true,
    }).limit(20)

    res.json(instructors)
  } catch (error) {
    console.error('Get nearby instructors error:', error)
    res.status(500).json({ message: 'Server error', error: error.message })
  }
}

export const getInstructorById = async (req, res) => {
  try {
    const { id } = req.params

    const instructor = await Instructor.findById(id).populate(
      'userId',
      'name email phone profileImage',
    )
    if (!instructor) {
      return res.status(404).json({ message: 'Instructor not found' })
    }

    const availableSlots = await AvailableSlot.find({ instructorId: id })

    res.json({
      instructor,
      availableSlots,
    })
  } catch (error) {
    console.error('Get instructor error:', error)
    res.status(500).json({ message: 'Server error', error: error.message })
  }
}

export const updateInstructor = async (req, res) => {
  try {
    const { id } = req.params
    const updates = req.body

    const instructor = await Instructor.findByIdAndUpdate(id, updates, {
      new: true,
    })
    if (!instructor) {
      return res.status(404).json({ message: 'Instructor not found' })
    }

    res.json({
      message: 'Instructor updated successfully',
      instructor,
    })
  } catch (error) {
    console.error('Update instructor error:', error)
    res.status(500).json({ message: 'Server error', error: error.message })
  }
}

export const setAvailableSlots = async (req, res) => {
  try {
    const { id } = req.params
    const { slots } = req.body

    const instructor = await Instructor.findById(id)
    if (!instructor) {
      return res.status(404).json({ message: 'Instructor not found' })
    }

    await AvailableSlot.deleteMany({ instructorId: id })

    const newSlots = slots.map((slot) => ({
      instructorId: id,
      ...slot,
    }))

    await AvailableSlot.insertMany(newSlots)

    res.json({
      message: 'Available slots updated successfully',
      slots: newSlots,
    })
  } catch (error) {
    console.error('Set available slots error:', error)
    res.status(500).json({ message: 'Server error', error: error.message })
  }
}

export const searchInstructors = async (req, res) => {
  try {
    const { city, licenseType, minPrice, maxPrice, minRating } = req.query

    const filter = { isActive: true }

    if (city) filter.city = new RegExp(city, 'i')
    if (licenseType) filter.licenseType = licenseType
    if (minPrice || maxPrice) {
      filter.pricePerHour = {}
      if (minPrice) filter.pricePerHour.$gte = parseFloat(minPrice)
      if (maxPrice) filter.pricePerHour.$lte = parseFloat(maxPrice)
    }
    if (minRating) filter.rating = { $gte: parseFloat(minRating) }

    const instructors = await Instructor.find(filter).limit(20)

    res.json(instructors)
  } catch (error) {
    console.error('Search instructors error:', error)
    res.status(500).json({ message: 'Server error', error: error.message })
  }
}
