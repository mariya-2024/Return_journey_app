export function serializeUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    phone: user.phone,
    vehicleType: user.vehicleType,
    vehicleNumber: user.vehicleNumber,
  };
}
