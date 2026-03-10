import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import { connectDB } from './config/database.js'
import authRoutes from './routes/authRoutes.js'
import instructorRoutes from './routes/instructorRoutes.js'
import lessonRoutes from './routes/lessonRoutes.js'

dotenv.config()

const app = express()

app.use(cors())
app.use(express.json())

connectDB()

app.use('/api/auth', authRoutes)
app.use('/api/instructors', instructorRoutes)
app.use('/api/lessons', lessonRoutes)

app.get('/api/health', (req, res) => {
  res.json({ status: 'Backend is running' })
})

const PORT = process.env.PORT || 3000

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)
})
