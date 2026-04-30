const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const crypto = require('crypto');
const User = require('../models/User');
const Audit = require('../models/Audit');
const { sendEmail } = require('../config/mailer');

// Generate JWT token
const generateToken = (user) => {
    return jwt.sign(
        { 
            id: user.id, 
            email: user.email, 
            role: user.role,
            username: user.username 
        },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRE || '7d' }
    );
};

// Generate random token for email verification/password reset
const generateRandomToken = () => {
    return crypto.randomBytes(32).toString('hex');
};

// Register new user
router.post('/register', [
    body('username').trim().isLength({ min: 3 }).withMessage('Username must be at least 3 characters'),
    body('email').isEmail().normalizeEmail().withMessage('Please enter a valid email'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
    body('role').isIn(['customer', 'fishermen']).withMessage('Invalid role')
], async (req, res) => {
    try {
        // Validate input
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                errors: errors.array()
            });
        }

        const { username, email, password, role, full_name, phone, address } = req.body;

        // Check if user already exists
        User.findByEmail(email, async (err, results) => {
            if (err) {
                return res.status(500).json({
                    success: false,
                    message: 'Server error'
                });
            }

            if (results.length > 0) {
                return res.status(400).json({
                    success: false,
                    message: 'Email already registered'
                });
            }

            // Check username
            User.findByUsername(username, async (err, results) => {
                if (err) {
                    return res.status(500).json({
                        success: false,
                        message: 'Server error'
                    });
                }

                if (results.length > 0) {
                    return res.status(400).json({
                        success: false,
                        message: 'Username already taken'
                    });
                }

                // Hash password
                const salt = await bcrypt.genSalt(10);
                const hashedPassword = await bcrypt.hash(password, salt);

                // Create user
                const userData = {
                    username,
                    email,
                    password: hashedPassword,
                    role,
                    full_name,
                    phone,
                    address
                };

                User.create(userData, (err, result) => {
                    if (err) {
                        return res.status(500).json({
                            success: false,
                            message: 'Error creating user'
                        });
                    }

                    // Generate token
                    const user = {
                        id: result.insertId,
                        username,
                        email,
                        role
                    };
                    const token = generateToken(user);

                    // Record audit for registration
                    Audit.create(user.id, 'user_registered', JSON.stringify({ username: user.username, email: user.email, role: user.role }), req.ip, null, () => {});

                    res.status(201).json({
                        success: true,
                        message: 'User registered successfully',
                        token,
                        user: {
                            id: user.id,
                            username: user.username,
                            email: user.email,
                            role: user.role
                        }
                    });
                });
            });
        });
    } catch (error) {
        console.error('Register error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

// Login user
router.post('/login', [
    body('email').isEmail().normalizeEmail().withMessage('Please enter a valid email'),
    body('password').notEmpty().withMessage('Password is required')
], async (req, res) => {
    try {
        // Validate input
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                errors: errors.array()
            });
        }

        const { email, password } = req.body;

        // Find user
        User.findByEmail(email, async (err, results) => {
            if (err) {
                return res.status(500).json({
                    success: false,
                    message: 'Server error'
                });
            }

            if (results.length === 0) {
                return res.status(401).json({
                    success: false,
                    message: 'Invalid credentials'
                });
            }

            const user = results[0];

            // Check if user is active
            if (user.status !== 'active') {
                return res.status(403).json({
                    success: false,
                    message: 'Account is not active'
                });
            }

            // Verify password
            const isMatch = await bcrypt.compare(password, user.password);
            
            if (!isMatch) {
                return res.status(401).json({
                    success: false,
                    message: 'Invalid credentials'
                });
            }

            // Generate token
            const token = generateToken(user);

            // Record audit for login
            Audit.create(user.id, 'user_logged_in', JSON.stringify({ user_id: user.id, email: user.email }), req.ip, null, () => {});

            res.json({
                success: true,
                message: 'Login successful',
                token,
                user: {
                    id: user.id,
                    username: user.username,
                    email: user.email,
                    role: user.role,
                    full_name: user.full_name
                }
            });
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

// Verify token
router.get('/verify', (req, res) => {
    try {
        const authHeader = req.headers.authorization;
        
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({
                success: false,
                message: 'No token provided'
            });
        }

        const token = authHeader.split(' ')[1];
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        res.json({
            success: true,
            user: decoded
        });
    } catch (error) {
        res.status(401).json({
            success: false,
            message: 'Invalid token'
        });
    }
});

// ── EMAIL VERIFICATION ──

// Verify email address
router.get('/verify-email/:token', (req, res) => {
    try {
        const { token } = req.params;

        User.findByEmailVerificationToken(token, (err, results) => {
            if (err) {
                return res.status(500).json({
                    success: false,
                    message: 'Server error',
                    error: err.message
                });
            }

            if (results.length === 0) {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid or expired verification token'
                });
            }

            const user = results[0];

            // Check if token has expired
            if (new Date(user.email_verification_expires) < new Date()) {
                return res.status(400).json({
                    success: false,
                    message: 'Verification link has expired'
                });
            }

            // Mark email as verified
            User.verifyEmail(user.id, (err) => {
                if (err) {
                    return res.status(500).json({
                        success: false,
                        message: 'Error verifying email'
                    });
                }

                // Record audit
                Audit.create(user.id, 'email_verified', JSON.stringify({ user_id: user.id, email: user.email }), req.ip, null, () => {});

                res.json({
                    success: true,
                    message: 'Email verified successfully. You can now login.'
                });
            });
        });
    } catch (error) {
        console.error('Email verification error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

// Resend verification email
router.post('/resend-verification', [
    body('email').isEmail().normalizeEmail().withMessage('Please enter a valid email')
], (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                errors: errors.array()
            });
        }

        const { email } = req.body;

        User.findByEmail(email, (err, results) => {
            if (err) {
                return res.status(500).json({
                    success: false,
                    message: 'Server error'
                });
            }

            if (results.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: 'Email not found'
                });
            }

            const user = results[0];

            if (user.email_verified) {
                return res.status(400).json({
                    success: false,
                    message: 'Email already verified'
                });
            }

            // Generate new verification token
            const verificationToken = generateRandomToken();
            const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

            User.updateVerificationToken(user.id, verificationToken, expiresAt, (err) => {
                if (err) {
                    return res.status(500).json({
                        success: false,
                        message: 'Error generating verification token'
                    });
                }

                // Send verification email
                const verificationLink = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/verify-email.html?token=${verificationToken}`;
                
                sendEmail({
                    to: user.email,
                    subject: 'Verify Your Aquatrack Email',
                    html: `
                        <h2>Welcome to Aquatrack!</h2>
                        <p>Hi ${user.full_name || user.username},</p>
                        <p>Please verify your email by clicking the link below:</p>
                        <a href="${verificationLink}" style="display: inline-block; padding: 10px 20px; background: #6366f1; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0;">Verify Email</a>
                        <p>Or copy this link: <a href="${verificationLink}">${verificationLink}</a></p>
                        <p>This link expires in 24 hours.</p>
                        <p>If you didn't create this account, please ignore this email.</p>
                    `,
                    text: `Verify your email: ${verificationLink}`
                }, (err) => {
                    if (err) {
                        console.error('Email sending error:', err);
                        return res.status(500).json({
                            success: false,
                            message: 'Error sending verification email'
                        });
                    }

                    res.json({
                        success: true,
                        message: 'Verification email sent. Please check your inbox.'
                    });
                });
            });
        });
    } catch (error) {
        console.error('Resend verification error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

// ── PASSWORD RESET ──

// Request password reset
router.post('/forgot-password', [
    body('email').isEmail().normalizeEmail().withMessage('Please enter a valid email')
], (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                errors: errors.array()
            });
        }

        const { email } = req.body;

        User.findByEmail(email, (err, results) => {
            if (err) {
                return res.status(500).json({
                    success: false,
                    message: 'Server error'
                });
            }

            // Always return success for security (don't reveal if email exists)
            if (results.length === 0) {
                return res.json({
                    success: true,
                    message: 'If that email address is in our system, we will send password reset instructions.'
                });
            }

            const user = results[0];

            // Generate reset token
            const resetToken = generateRandomToken();
            const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

            User.updateResetPasswordToken(user.id, resetToken, expiresAt, (err) => {
                if (err) {
                    return res.status(500).json({
                        success: false,
                        message: 'Error generating reset token'
                    });
                }

                // Send reset password email
                const resetLink = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/reset-password.html?token=${resetToken}`;
                
                sendEmail({
                    to: user.email,
                    subject: 'Reset Your Aquatrack Password',
                    html: `
                        <h2>Password Reset Request</h2>
                        <p>Hi ${user.full_name || user.username},</p>
                        <p>We received a request to reset your password. Click the link below to create a new password:</p>
                        <a href="${resetLink}" style="display: inline-block; padding: 10px 20px; background: #6366f1; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0;">Reset Password</a>
                        <p>Or copy this link: <a href="${resetLink}">${resetLink}</a></p>
                        <p>This link expires in 1 hour.</p>
                        <p>If you didn't request this, please ignore this email and your password will remain unchanged.</p>
                    `,
                    text: `Reset your password: ${resetLink}`
                }, (err) => {
                    if (err) {
                        console.error('Email sending error:', err);
                        return res.status(500).json({
                            success: false,
                            message: 'Error sending reset email'
                        });
                    }

                    // Record audit
                    Audit.create(user.id, 'password_reset_requested', JSON.stringify({ user_id: user.id, email: user.email }), req.ip, null, () => {});

                    res.json({
                        success: true,
                        message: 'If that email address is in our system, we will send password reset instructions.'
                    });
                });
            });
        });
    } catch (error) {
        console.error('Forgot password error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

// Verify reset token and reset password
router.post('/reset-password', [
    body('token').notEmpty().withMessage('Reset token is required'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
    body('confirmPassword').notEmpty().withMessage('Confirm password is required')
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                errors: errors.array()
            });
        }

        const { token, password, confirmPassword } = req.body;

        if (password !== confirmPassword) {
            return res.status(400).json({
                success: false,
                message: 'Passwords do not match'
            });
        }

        User.findByResetPasswordToken(token, async (err, results) => {
            if (err) {
                return res.status(500).json({
                    success: false,
                    message: 'Server error'
                });
            }

            if (results.length === 0) {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid or expired reset token'
                });
            }

            const user = results[0];

            // Check if token has expired
            if (new Date(user.reset_password_expires) < new Date()) {
                return res.status(400).json({
                    success: false,
                    message: 'Reset link has expired'
                });
            }

            // Hash new password
            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash(password, salt);

            // Update password and clear reset token
            User.resetPassword(user.id, hashedPassword, (err) => {
                if (err) {
                    return res.status(500).json({
                        success: false,
                        message: 'Error resetting password'
                    });
                }

                // Record audit
                Audit.create(user.id, 'password_reset_completed', JSON.stringify({ user_id: user.id, email: user.email }), req.ip, null, () => {});

                res.json({
                    success: true,
                    message: 'Password reset successfully. You can now login with your new password.'
                });
            });
        });
    } catch (error) {
        console.error('Reset password error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

// Admin Registration
router.post('/admin/register', [
    body('registration_code').notEmpty().withMessage('Registration code is required'),
    body('username').trim().isLength({ min: 3 }).withMessage('Username must be at least 3 characters'),
    body('email').isEmail().normalizeEmail().withMessage('Please enter a valid email'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters')
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                errors: errors.array()
            });
        }

        const { registration_code, username, email, password, full_name } = req.body;

        // Verify registration code
        const validCodes = process.env.ADMIN_REGISTRATION_CODES ? process.env.ADMIN_REGISTRATION_CODES.split(',') : ['ADMIN2026'];
        if (!validCodes.includes(registration_code.trim())) {
            return res.status(400).json({
                success: false,
                message: 'Invalid registration code'
            });
        }

        // Check if user already exists
        User.findByEmail(email, async (err, results) => {
            if (err) {
                return res.status(500).json({
                    success: false,
                    message: 'Server error'
                });
            }

            if (results.length > 0) {
                return res.status(400).json({
                    success: false,
                    message: 'Email already registered'
                });
            }

            // Check username
            User.findByUsername(username, async (err, results) => {
                if (err) {
                    return res.status(500).json({
                        success: false,
                        message: 'Server error'
                    });
                }

                if (results.length > 0) {
                    return res.status(400).json({
                        success: false,
                        message: 'Username already taken'
                    });
                }

                // Hash password
                const salt = await bcrypt.genSalt(10);
                const hashedPassword = await bcrypt.hash(password, salt);

                // Create admin user
                const userData = {
                    username,
                    email,
                    password: hashedPassword,
                    role: 'admin',
                    full_name: full_name || username,
                    email_verified: 1
                };

                User.create(userData, (err, result) => {
                    if (err) {
                        return res.status(500).json({
                            success: false,
                            message: 'Error creating admin account'
                        });
                    }

                    // Record audit
                    Audit.create(result.insertId, 'admin_registered', JSON.stringify({ email, username }), req.ip, null, () => {});

                    res.json({
                        success: true,
                        message: 'Admin account created successfully'
                    });
                });
            });
        });
    } catch (error) {
        console.error('Admin registration error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

// Admin Login
router.post('/admin/login', [
    body('email').isEmail().normalizeEmail().withMessage('Please enter a valid email'),
    body('password').notEmpty().withMessage('Password is required')
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                errors: errors.array()
            });
        }

        const { email, password } = req.body;

        // Find user by email
        User.findByEmail(email, async (err, results) => {
            if (err) {
                return res.status(500).json({
                    success: false,
                    message: 'Server error'
                });
            }

            if (results.length === 0) {
                return res.status(401).json({
                    success: false,
                    message: 'Email or password is incorrect'
                });
            }

            const user = results[0];

            // Check if user is admin
            if (user.role !== 'admin') {
                return res.status(403).json({
                    success: false,
                    message: 'Only administrators can access the admin portal'
                });
            }

            // Compare passwords
            const isPasswordValid = await bcrypt.compare(password, user.password);
            if (!isPasswordValid) {
                return res.status(401).json({
                    success: false,
                    message: 'Email or password is incorrect'
                });
            }

            // Generate token
            const token = generateToken(user);

            // Record audit
            Audit.create(user.id, 'admin_login', JSON.stringify({ email }), req.ip, null, () => {});

            res.json({
                success: true,
                message: 'Login successful',
                token,
                user: {
                    id: user.id,
                    username: user.username,
                    email: user.email,
                    full_name: user.full_name,
                    role: user.role
                }
            });
        });
    } catch (error) {
        console.error('Admin login error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

module.exports = router;
