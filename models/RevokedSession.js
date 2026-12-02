import mongoose from 'mongoose';

// Sessions ended with "Sign out". The login cookie is a signed token, so deleting the cookie alone would leave a copied
// token usable until it expires; listing its id here makes it stop working at once. MongoDB removes each entry
// automatically when the token would have expired anyway.
const revokedSessionSchema = new mongoose.Schema({
  jti: { type: String, required: true, unique: true },
  expiresAt: { type: Date, required: true },
});

revokedSessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export default mongoose.model('RevokedSession', revokedSessionSchema);
