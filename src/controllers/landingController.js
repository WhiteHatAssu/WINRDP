const prisma = require('../config/prisma');

async function createLanding(req, res, next) {
  try {
    const payload = req.body;
    const page = await prisma.landingPage.create({
      data: {
        userId: req.user.sub,
        slug: payload.slug,
        hero: payload.hero,
        description: payload.description,
        curriculum: payload.curriculum,
        instructor: payload.instructor,
        faq: payload.faq,
        testimonials: payload.testimonials,
        price: payload.price
      }
    });
    return res.status(201).json(page);
  } catch (err) { return next(err); }
}

async function renderLanding(req, res, next) {
  try {
    const { username, slug } = req.params;
    const user = await prisma.user.findUnique({ where: { username } });
    if (!user) return res.status(404).send('Not found');

    const page = await prisma.landingPage.findFirst({ where: { userId: user.id, slug } });
    if (!page) return res.status(404).send('Not found');

    return res.render('landing', { page, user });
  } catch (err) { return next(err); }
}

module.exports = { createLanding, renderLanding };
