import User from '../models/User.js'
import Student from '../models/Student.js'
import Instructor from '../models/Instructor.js'
import jwt from 'jsonwebtoken'
import { validationResult } from 'express-validator'

export const register = async (req, res) => {
  try {
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() })
    }

    const { name, email, password, phone, role, ...profileData } = req.body

    const existingUser = await User.findOne({ email })
    if (existingUser) {
      return res.status(400).json({ message: 'Email already registered' })
    }

    const newUser = new User({
      name,
      email,
      password,
      phone,
      role,
    })

    await newUser.save()

    if (role === 'student') {
      const student = new Student({
        userId: newUser._id,
        licenseType: profileData.licenseType,
        preferredLocation: {
          type: 'Point',
          coordinates: profileData.coordinates || [-46.6333, -23.5505], // Default SP
        },
        city: profileData.city,
      })
      await student.save()
    } else if (role === 'instructor') {
      const instructor = new Instructor({
        userId: newUser._id,
        licenseType: profileData.licenseType,
        yearsOfExperience: profileData.yearsOfExperience,
        bio: profileData.bio,
        location: {
          type: 'Point',
          coordinates: profileData.coordinates || [-46.6333, -23.5505], // Default SP
        },
        city: profileData.city,
        pricePerHour: profileData.pricePerHour,
        vehicleBrand: profileData.vehicleBrand,
        vehicleModel: profileData.vehicleModel,
        vehiclePlate: profileData.vehiclePlate,
      })
      await instructor.save()
    }

    const token = jwt.sign(
      { id: newUser._id, email: newUser.email, role: newUser.role },
      process.env.JWT_SECRET || 'secret_key',
      { expiresIn: '7d' },
    )

    res.status(201).json({
      message: 'User registered successfully',
      token,
      user: {
        id: newUser._id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
      },
    })
  } catch (error) {
    console.error('Registration error:', error)
    res.status(500).json({
      message: 'Server error during registration',
      error: error.message,
    })
  }
}

export const login = async (req, res) => {
  try {
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() })
    }

    const { email, password } = req.body

    const user = await User.findOne({ email })
    if (!user) {
      return res.status(400).json({ message: 'Invalid email or password' })
    }

    const isPasswordValid = await user.comparePassword(password)
    if (!isPasswordValid) {
      return res.status(400).json({ message: 'Invalid email or password' })
    }

    const token = jwt.sign(
      { id: user._id, email: user.email, role: user.role },
      process.env.JWT_SECRET || 'secret_key',
      { expiresIn: '7d' },
    )

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    })
  } catch (error) {
    console.error('Login error:', error)
    res
      .status(500)
      .json({ message: 'Server error during login', error: error.message })
  }
}

export const getCurrentUser = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password')
    if (!user) {
      return res.status(404).json({ message: 'User not found' })
    }

    let profile = null
    if (user.role === 'student') {
      profile = await Student.findOne({ userId: user._id })
    } else if (user.role === 'instructor') {
      profile = await Instructor.findOne({ userId: user._id })
    }

    res.json({
      user,
      profile,
    })
  } catch (error) {
    console.error('Get current user error:', error)
    res.status(500).json({ message: 'Server error', error: error.message })
  }
}
