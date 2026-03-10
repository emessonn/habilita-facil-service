import { Router } from 'express'
import {
  register,
  login,
  getCurrentUser,
} from '../controllers/authController.js'
import { authenticateToken } from '../middleware/auth.js'
import { body } from 'express-validator'

const router = Router()

const registerValidation = [
  body('name').notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('Valid email is required'),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters'),
  body('phone').notEmpty().withMessage('Phone is required'),
  body('role')
    .isIn(['student', 'instructor'])
    .withMessage('Role must be student or instructor'),
]

const loginValidation = [
  body('email').isEmail().withMessage('Valid email is required'),
  body('password').notEmpty().withMessage('Password is required'),
]

router.post('/register', registerValidation, register)
router.post('/login', loginValidation, login)
router.get('/me', authenticateToken, getCurrentUser)

export default router
