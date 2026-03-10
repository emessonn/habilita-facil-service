import { Router } from 'express'
import {
  getNearbyInstructors,
  getInstructorById,
  updateInstructor,
  setAvailableSlots,
  searchInstructors,
} from '../controllers/instructorController.js'
import { authenticateToken } from '../middleware/auth.js'

const router = Router()

router.get('/nearby', getNearbyInstructors)
router.get('/search', searchInstructors)
router.get('/:id', getInstructorById)
router.put('/:id', authenticateToken, updateInstructor)
router.post('/:id/available-slots', authenticateToken, setAvailableSlots)

export default router
