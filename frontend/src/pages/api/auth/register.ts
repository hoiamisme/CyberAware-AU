// src/pages/api/auth/register.ts
import type { NextApiRequest, NextApiResponse } from 'next'
import bcrypt from 'bcryptjs'
import { getPrismaClient } from '../../../lib/prisma'
import { addEmailJob } from '../../../lib/queue'
import { loggers } from '../../../lib/logger'
import { metricsHelpers } from '../../../lib/metrics'
import { withSecurity, withRateLimit, withMiddleware } from '../../../middleware/apiSecurity'

async function registerHandler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  const startTime = Date.now();
  const ip = (req.headers['x-forwarded-for'] as string) || req.socket.remoteAddress || 'Unknown';
  
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method not allowed' })
  }

  try {
    // Get connected Prisma client
    const prisma = await getPrismaClient();
    const { 
      name, 
      email, 
      password, 
      rank, 
      unit,
      securityQuestion1,
      securityAnswer1,
      securityQuestion2,
      securityAnswer2,
      securityQuestion3,
      securityAnswer3
    } = req.body

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Nama, email, dan password harus diisi' })
    }

    // Validate security questions
    if (!securityQuestion1 || !securityAnswer1 || 
        !securityQuestion2 || !securityAnswer2 || 
        !securityQuestion3 || !securityAnswer3) {
      return res.status(400).json({ message: 'Semua pertanyaan dan jawaban keamanan harus diisi' })
    }

    // Check for duplicate questions
    const questions = [securityQuestion1, securityQuestion2, securityQuestion3]
    const uniqueQuestions = new Set(questions)
    if (uniqueQuestions.size !== 3) {
      return res.status(400).json({ message: 'Ketiga pertanyaan keamanan harus berbeda' })
    }

    // Check if email already exists
    const existingEmail = await prisma.user.findUnique({
      where: { email }
    })

    if (existingEmail) {
      loggers.user.failed_login(email, ip);
      metricsHelpers.trackUserRegistration(false);
      return res.status(409).json({ message: 'Email sudah terdaftar', field: 'email' })
    }

    // Check if name already exists
    const existingName = await prisma.user.findFirst({
      where: { name }
    })

    if (existingName) {
      return res.status(409).json({ message: 'Nama sudah terdaftar', field: 'name' })
    }

    // Check if password already exists (hash comparison)
    const allUsers = await prisma.user.findMany({
      select: { password: true }
    })
    
    for (const user of allUsers) {
      const passwordMatch = await bcrypt.compare(password, user.password)
      if (passwordMatch) {
        loggers.security.suspicious_activity(0, 'duplicate_password_attempt', ip);
        loggers.api.response('POST', '/api/auth/register', 409, Date.now() - startTime);
        return res.status(409).json({ message: 'Password sudah digunakan', field: 'password' })
      }
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10)

    // Hash security answers (normalize to lowercase first for case-insensitive comparison)
    const hashedAnswer1 = await bcrypt.hash(securityAnswer1.trim().toLowerCase(), 10)
    const hashedAnswer2 = await bcrypt.hash(securityAnswer2.trim().toLowerCase(), 10)
    const hashedAnswer3 = await bcrypt.hash(securityAnswer3.trim().toLowerCase(), 10)

    // Create new user
    const newUser = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        role: 'student',
        rank: rank || null,
        unit: unit || null,
        securityQuestion1,
        securityAnswer1: hashedAnswer1,
        securityQuestion2,
        securityAnswer2: hashedAnswer2,
        securityQuestion3,
        securityAnswer3: hashedAnswer3
      }
    })

    // Remove password from response
    const { password: _, ...userWithoutPassword } = newUser

    // Log successful registration
    loggers.user.registration(newUser.email, ip);
    metricsHelpers.trackUserRegistration(true);

    // Queue welcome email (non-blocking - don't let this fail registration)
    if (typeof addEmailJob === 'function') {
      try {
        await addEmailJob({
          type: 'welcome',
          to: newUser.email,
          subject: 'Selamat Datang di CyberAware TNI AU',
          data: {
            name: newUser.name,
            email: newUser.email,
            registrationDate: new Date().toISOString()
          }
        });
        loggers.queue.job_added('email', `welcome-${newUser.id}`, 'welcome');
      } catch (queueError) {
        // Log error but DON'T fail registration
        console.warn('⚠️ Email queue failed (registration still successful):', queueError);
        try {
          loggers.queue.job_failed('email', `welcome-${newUser.id}`, queueError);
        } catch (logError) {
          // Ignore logging errors
        }
      }
    }

    // ALWAYS return success response (registration completed successfully)
    return res.status(201).json({
      message: 'Registrasi berhasil',
      user: userWithoutPassword
    })
  } catch (error) {
    console.error('Registration error:', error);
    metricsHelpers.trackError('registration', 'medium');
    return res.status(500).json({ 
      message: 'Terjadi kesalahan saat mendaftar',
      error: process.env.NODE_ENV === 'development' ? String(error) : undefined
    })
  }
}

// Apply security middleware with rate limiting (5 registrations per 15 minutes per IP)
export default withMiddleware(
  withSecurity,
  withRateLimit(5, 15 * 60 * 1000)
)(registerHandler);


