import { Router } from 'express'
import {
  createLessonRequest,
  getInstructorRequests,
  getStudentRequests,
  updateLessonRequest,
  getLessions,
  updateLesson,
} from '../controllers/lessonController.js'
import { authenticateToken } from '../middleware/auth.js'

const router = Router()

router.post('/request', authenticateToken, createLessonRequest)
router.get(
  '/requests/instructor/:instructorId',
  authenticateToken,
  getInstructorRequests,
)
router.get(
  '/requests/student/:studentId',
  authenticateToken,
  getStudentRequests,
)
router.put('/request/:id', authenticateToken, updateLessonRequest)
router.get('/', authenticateToken, getLessions)
router.put('/:id', authenticateToken, updateLesson)

export default router
