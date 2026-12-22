const COLUMNS =
  'id, company_id, username, full_name, email, phone, avatar, role, driver_mode';

// The frontend reads camelCase
const toUser = (u) => ({
  id: u.id, companyId: u.company_id, username: u.username, fullName: u.full_name,
  email: u.email, phone: u.phone, avatar: u.avatar, role: u.role, driverMode: u.driver_mode,
});

module.exports = { COLUMNS, toUser };
