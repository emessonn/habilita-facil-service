import LessonRequest from '../models/LessonRequest.js'
import Lesson from '../models/Lesson.js'
import Student from '../models/Student.js'
import Instructor from '../models/Instructor.js'

export const createLessonRequest = async (req, res) => {
  try {
    const {
      studentId,
      instructorId,
      requestedDate,
      requestedTime,
      durationMinutes,
      message,
    } = req.body

    const student = await Student.findById(studentId)
    const instructor = await Instructor.findById(instructorId)

    if (!student || !instructor) {
      return res
        .status(404)
        .json({ message: 'Student or instructor not found' })
    }

    const lessonRequest = new LessonRequest({
      studentId,
      instructorId,
      requestedDate,
      requestedTime,
      durationMinutes: durationMinutes || 60,
      message: message || '',
      status: 'pending',
    })

    await lessonRequest.save()

    res.status(201).json({
      message: 'Lesson request created successfully',
      lessonRequest,
    })
  } catch (error) {
    console.error('Create lesson request error:', error)
    res.status(500).json({ message: 'Server error', error: error.message })
  }
}

export const getInstructorRequests = async (req, res) => {
  try {
    const { instructorId } = req.params

    const requests = await LessonRequest.find({ instructorId })
      .populate('studentId', 'userId')
      .populate({
        path: 'studentId',
        populate: {
          path: 'userId',
          select: 'name email phone profileImage',
        },
      })
      .sort({ createdAt: -1 })

    res.json(requests)
  } catch (error) {
    console.error('Get instructor requests error:', error)
    res.status(500).json({ message: 'Server error', error: error.message })
  }
}

export const getStudentRequests = async (req, res) => {
  try {
    const { studentId } = req.params

    const requests = await LessonRequest.find({ studentId })
      .populate('instructorId', 'userId city pricePerHour rating')
      .populate({
        path: 'instructorId',
        populate: {
          path: 'userId',
          select: 'name email phone profileImage',
        },
      })
      .sort({ createdAt: -1 })

    res.json(requests)
  } catch (error) {
    console.error('Get student requests error:', error)
    res.status(500).json({ message: 'Server error', error: error.message })
  }
}

export const updateLessonRequest = async (req, res) => {
  try {
    const { id } = req.params
    const { status } = req.body

    const lessonRequest = await LessonRequest.findByIdAndUpdate(
      id,
      { status, updatedAt: new Date() },
      { new: true },
    )

    if (!lessonRequest) {
      return res.status(404).json({ message: 'Lesson request not found' })
    }

    if (status === 'accepted') {
      const lesson = new Lesson({
        studentId: lessonRequest.studentId,
        instructorId: lessonRequest.instructorId,
        lessonRequestId: id,
        scheduledDate: lessonRequest.requestedDate,
        scheduledTime: lessonRequest.requestedTime,
        durationMinutes: lessonRequest.durationMinutes,
        status: 'scheduled',
      })
      await lesson.save()
    }

    res.json({
      message: 'Lesson request updated successfully',
      lessonRequest,
    })
  } catch (error) {
    console.error('Update lesson request error:', error)
    res.status(500).json({ message: 'Server error', error: error.message })
  }
}

export const getLessions = async (req, res) => {
  try {
    const { studentId, instructorId } = req.query

    const filter = {}
    if (studentId) filter.studentId = studentId
    if (instructorId) filter.instructorId = instructorId

    const lessons = await Lesson.find(filter)
      .populate('studentId')
      .populate('instructorId')
      .sort({ scheduledDate: 1 })

    res.json(lessons)
  } catch (error) {
    console.error('Get lessons error:', error)
    res.status(500).json({ message: 'Server error', error: error.message })
  }
}

export const updateLesson = async (req, res) => {
  try {
    const { id } = req.params
    const updates = req.body

    const lesson = await Lesson.findByIdAndUpdate(
      id,
      { ...updates, updatedAt: new Date() },
      { new: true },
    )

    if (!lesson) {
      return res.status(404).json({ message: 'Lesson not found' })
    }

    res.json({
      message: 'Lesson updated successfully',
      lesson,
    })
  } catch (error) {
    console.error('Update lesson error:', error)
    res.status(500).json({ message: 'Server error', error: error.message })
  }
}
