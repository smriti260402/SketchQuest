const { z } = require('zod');

const updateProfileSchema = z.object({
  body: z
    .object({
      username: z.string().trim().min(3).max(30).optional(),
      email: z.string().trim().email().optional(),
      avatarId: z.string().min(1).optional(),
    })
    .refine((d) => Object.keys(d).length > 0, { message: 'At least one field required' }),
});

const changePasswordSchema = z.object({
  body: z.object({
    currentPassword: z.string().min(1),
    newPassword: z.string().min(8).max(128),
  }),
});

const updateSettingsSchema = z.object({
  body: z.object({
    music: z.boolean().optional(),
    soundEffects: z.boolean().optional(),
    notifications: z.boolean().optional(),
    darkMode: z.boolean().optional(),
    theme: z.string().max(32).optional(),
    brushSize: z.number().int().min(1).max(20).optional(),
    highContrast: z.boolean().optional(),
    reducedMotion: z.boolean().optional(),
  }),
});

const deleteAccountSchema = z.object({
  body: z.object({
    password: z.string().min(1),
  }),
});

module.exports = {
  updateProfileSchema,
  changePasswordSchema,
  updateSettingsSchema,
  deleteAccountSchema,
};
