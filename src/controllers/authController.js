const bcrypt = require('bcrypt');
const prisma = require('../config/prisma');
const { signAccessToken, signRefreshToken } = require('../utils/jwt');

async function register(req, res, next) {
  try {
    const { email, password, name, username } = req.validatedBody;
    const existing = await prisma.user.findFirst({ where: { OR: [{ email }, { username }] } });
    if (existing) return res.status(409).json({ error: 'Email or username already exists' });

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await prisma.user.create({ data: { email, passwordHash, name, username } });
    return res.status(201).json({ userId: user.id });
  } catch (err) {
    return next(err);
  }
}

async function login(req, res, next) {
  try {
    const { email, password } = req.validatedBody;
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) return res.status(401).json({ error: 'Invalid credentials' });

    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) return res.status(401).json({ error: 'Invalid credentials' });

    const payload = { sub: user.id, email: user.email };
    return res.json({
      accessToken: signAccessToken(payload),
      refreshToken: signRefreshToken(payload)
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = { register, login };
